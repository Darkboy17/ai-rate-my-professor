import hashlib
import json
import logging
import os
import re
from collections.abc import Generator
from pathlib import Path
from threading import Lock
from typing import Any

import certifi
from dotenv import load_dotenv
from langchain_core.documents import Document
from langchain_core.messages import AIMessage, BaseMessage, HumanMessage
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_groq import ChatGroq
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_pinecone import PineconeVectorStore
from pinecone import Pinecone, ServerlessSpec

from app.services.token_tracker import TokenTracker
from app.schemas.chat import ChatHistoryMessage

logger = logging.getLogger(__name__)


SYSTEM_PROMPT = """
You are an AI assistant specializing in helping students find professors based on their specific criteria.
Use the retrieved professor reviews as your source of truth.

For each relevant professor, respond in clear Markdown and include:
- **Professor**: Professor's name
- **Subject**: Subject the professor teaches
- **Stars**: Overall rating given by students
- **Review**: A concise summary of student feedback

If the query is broad, ask a focused follow-up question. If the retrieved context does not contain enough
information, say that clearly. Do not fabricate professor details. Keep recommendations grounded in the
provided context and remind students to consider multiple sources when making course decisions.
"""


USER_PROMPT = """
Question:
{question}

Retrieved professor review context:
{context}
"""


class RAGChatbot:
    _model_collections = [
        "llama3-70b-8192",
        "mistral-saba-24b",
        "llama3-8b-8192",
        "llama-3.3-70b-versatile",
        "mixtral-8x7b-32768",
        "gemma-7b",
        "mistral-7b",
        "phi-2",
        "mpt-30b",
        "deepseek-67b",
        "command-r-plus",
        "yi-34b",
    ]

    _embedding_model_collections = [
        "intfloat/e5-large-v2",
        "sentence-transformers/all-MiniLM-L6-v2",
        "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
        "thenlper/gte-small",
        "BAAI/bge-small-en-v1.5",
        "BAAI/bge-large-en-v1.5",
        "jinaai/jina-embeddings-v2-base-en",
        "hkunlp/instructor-large",
        "thenlper/gte-large",
        "bge-m3",
        "Alibaba-NLP/gte-base-en-v1.5",
        "deepmind/gemma-7b",
        "Cohere/command-r-plus",
        "openai/text-embedding-ada-002",
    ]

    def __init__(
        self,
        data_dir: str = "./app/data",
        model_name: str = _model_collections[3],
        embed_model_name: str = _embedding_model_collections[7],
        token_limit: int = 8192,
        pinecone_index_name: str = "professor-reviews-index",
        embedding_dimension: int = 768,
        tracking_file: str = "token_tracking.json",
        namespace: str = "professor_reviews",
        similarity_top_k: int = 20,
    ) -> None:
        self.data_dir = Path(data_dir)
        self.json_file_path = self.data_dir / "reviews.json"
        self.hash_store_path = self.data_dir / "upserted_hashes.json"
        self.pinecone_index_name = pinecone_index_name
        self.embedding_dimension = embedding_dimension
        self.token_limit = token_limit
        self.namespace = namespace
        self.similarity_top_k = similarity_top_k
        self.chat_history: list[BaseMessage] = []
        self.history_lock = Lock()
        self.token_tracker = TokenTracker(tracking_file)

        self._validate_data_dir()
        self._initialize_environment()
        self._setup_langchain_components(model_name, embed_model_name)
        self._initialize_pinecone_index()
        self._load_vector_store()
        self._upsert_local_reviews()
        logger.info("LangChain RAG backend setup completed successfully")

    def get_chat_engine(self):
        return self

    def stream_chat(self, message: str):
        return _StreamingChatResponse(self.stream(message))

    def stream(
        self,
        message: str,
        history: list[ChatHistoryMessage] | None = None,
    ) -> Generator[str, None, None]:
        prompt_history = self._build_prompt_history(history)
        direct_response = self._get_direct_response(message)
        if direct_response:
            yield direct_response
            self._append_chat_history(message, direct_response)
            return

        docs = self._retrieve_documents(message, prompt_history)
        context = self._format_documents(docs)
        full_response = ""

        chain = self.prompt | self.llm | StrOutputParser()

        for token in chain.stream(
            {
                "chat_history": prompt_history,
                "context": context,
                "question": message,
            }
        ):
            full_response += token
            yield token

        self._append_chat_history(message, full_response)

    def chat(self, message: str) -> str:
        return "".join(self.stream(message))

    def index_review(self, review: dict[str, Any]) -> None:
        review_hash = self._compute_hash(review)
        upserted_hashes = self._load_upserted_hashes()

        if review_hash in upserted_hashes:
            logger.info("Review already exists in Pinecone: %s", review_hash)
            return

        self.vector_store.add_documents(
            [self._review_to_document(review)],
            ids=[review_hash],
        )
        upserted_hashes.add(review_hash)
        self._save_upserted_hashes(upserted_hashes)

    def refresh_index(self) -> None:
        self._load_vector_store()

    def _upsert_new_reviews(self, json_dir, index_name, pinecone):
        self.data_dir = Path(json_dir)
        self.json_file_path = self.data_dir / "reviews.json"
        self.hash_store_path = self.data_dir / "upserted_hashes.json"
        self.pinecone_index_name = index_name
        self.pc = pinecone
        self._initialize_pinecone_index()
        self._load_vector_store()
        self._upsert_local_reviews()
        return self.vector_store

    def _refresh_index(self):
        self.refresh_index()

    def _validate_data_dir(self) -> None:
        if not self.data_dir.exists():
            raise ValueError(f"Data directory {self.data_dir} does not exist")
        if not self.data_dir.is_dir():
            raise ValueError(f"{self.data_dir} is not a directory")

    def _initialize_environment(self) -> None:
        load_dotenv()
        self._set_model_cache_dir(os.getenv("MODEL_CACHE_DIR", r"H:\ML_Models\huggingface"))

        required_env_vars = ["GROQ_API_KEY", "PINECONE_API_KEY"]
        missing_vars = [var for var in required_env_vars if not os.getenv(var)]
        if missing_vars:
            raise ValueError(f"Missing environment variables: {', '.join(missing_vars)}")

    def _setup_langchain_components(self, model_name: str, embed_model_name: str) -> None:
        self.llm = ChatGroq(
            model=model_name,
            temperature=0,
            streaming=True,
            api_key=os.getenv("GROQ_API_KEY"),
        )
        self.embeddings = HuggingFaceEmbeddings(
            model=embed_model_name,
            cache_folder=os.environ.get("HF_HOME"),
        )
        self.prompt = ChatPromptTemplate.from_messages(
            [
                ("system", SYSTEM_PROMPT),
                MessagesPlaceholder("chat_history"),
                ("human", USER_PROMPT),
            ]
        )

    def _initialize_pinecone_index(self) -> None:
        self.pc = getattr(self, "pc", None) or Pinecone(
            api_key=os.getenv("PINECONE_API_KEY"),
            ssl_ca_certs=certifi.where(),
        )

        if self.pinecone_index_name not in self.pc.list_indexes().names():
            logger.info("Creating Pinecone index: %s", self.pinecone_index_name)
            self.pc.create_index(
                name=self.pinecone_index_name,
                dimension=self.embedding_dimension,
                metric="cosine",
                spec=ServerlessSpec(cloud="aws", region="us-east-1"),
            )

        self.pinecone_index = self.pc.Index(self.pinecone_index_name)

    def _load_vector_store(self) -> None:
        self.vector_store = PineconeVectorStore(
            index=self.pinecone_index,
            embedding=self.embeddings,
            namespace=self.namespace,
        )
        self.retriever = self.vector_store.as_retriever(
            search_kwargs={"k": self.similarity_top_k}
        )

    def _upsert_local_reviews(self) -> None:
        reviews = self._load_local_reviews()
        upserted_hashes = self._load_upserted_hashes()
        namespace_vector_count = self._get_namespace_vector_count()

        if namespace_vector_count is not None and namespace_vector_count < len(reviews):
            logger.warning(
                "Pinecone namespace '%s' has %s vectors for %s local reviews. "
                "Rebuilding LangChain vectors and hash state.",
                self.namespace,
                namespace_vector_count,
                len(reviews),
            )
            upserted_hashes = set()

        new_reviews = [
            review
            for review in reviews
            if self._compute_hash(review) not in upserted_hashes
        ]

        if not new_reviews:
            logger.info("No new local reviews to upsert.")
            return

        ids = [self._compute_hash(review) for review in new_reviews]
        documents = [self._review_to_document(review) for review in new_reviews]
        self.vector_store.add_documents(documents, ids=ids)
        upserted_hashes.update(ids)
        self._save_upserted_hashes(upserted_hashes)
        logger.info("Upserted %s local reviews with LangChain.", len(new_reviews))

    def _load_local_reviews(self) -> list[dict[str, Any]]:
        with self.json_file_path.open("r", encoding="utf-8") as file:
            data = json.load(file)

        reviews = data.get("reviews", [])
        if not isinstance(reviews, list):
            raise ValueError("Invalid reviews.json format. Expected a 'reviews' list.")
        return reviews

    def _review_to_document(self, review: dict[str, Any]) -> Document:
        metadata = {
            "professor": review.get("professor", ""),
            "subject": review.get("subject", ""),
            "stars": review.get("stars", ""),
            "review": review.get("review", ""),
            "text": review.get("review", ""),
        }

        page_content = (
            f"Professor: {metadata['professor']}\n"
            f"Subject: {metadata['subject']}\n"
            f"Stars: {metadata['stars']}\n"
            f"Review: {metadata['review']}"
        )
        return Document(page_content=page_content, metadata=metadata)

    def _retrieve_documents(
        self,
        message: str,
        history: list[BaseMessage] | None = None,
    ) -> list[Document]:
        if self._is_latest_review_query(message):
            latest_review = self._get_latest_local_review()
            if latest_review:
                logger.info("Using latest local review for latest-review query.")
                return [self._review_to_document(latest_review)]

        retrieval_query = self._build_contextual_retrieval_query(message, history or [])
        docs = self.retriever.invoke(retrieval_query)

        if not docs:
            logger.warning(
                "Pinecone returned no documents for query. Falling back to local reviews."
            )
            docs = self._fallback_retrieve_documents(retrieval_query)

        logger.info("Retrieved %s documents for query.", len(docs))
        return docs

    def _build_prompt_history(
        self,
        history: list[ChatHistoryMessage] | None,
    ) -> list[BaseMessage]:
        if not history:
            return self._get_chat_history()

        messages: list[BaseMessage] = []
        for item in history[-12:]:
            text = (item.text or "").strip()
            if not text:
                continue

            if item.sender == "user":
                messages.append(HumanMessage(content=text))
            elif item.sender == "bot":
                messages.append(AIMessage(content=text))

        return messages

    def _build_contextual_retrieval_query(
        self,
        message: str,
        history: list[BaseMessage],
    ) -> str:
        if not history:
            return message

        recent_history = history[-6:]
        history_text = "\n".join(
            f"{'User' if isinstance(item, HumanMessage) else 'Assistant'}: {item.content}"
            for item in recent_history
        )
        return (
            "Use the previous conversation to resolve pronouns, follow-up references, "
            "and implied professor or subject criteria.\n\n"
            f"Previous conversation:\n{history_text}\n\n"
            f"Follow-up question:\n{message}"
        )

    def _get_direct_response(self, message: str) -> str | None:
        if self._is_professor_count_query(message):
            return self._build_professor_count_response()
        return None

    def _is_professor_count_query(self, message: str) -> bool:
        terms = self._tokenize(message)
        count_terms = {"how", "many", "count", "total", "number"}
        professor_terms = {"professor", "professors"}
        dataset_terms = {
            "app",
            "current",
            "currently",
            "indexed",
            "details",
            "detail",
            "data",
            "dataset",
            "json",
            "records",
            "record",
        }
        return (
            bool(terms.intersection(count_terms))
            and bool(terms.intersection(professor_terms))
            and bool(terms.intersection(dataset_terms))
        )

    def _build_professor_count_response(self) -> str:
        reviews = self._load_local_reviews()
        total_records = len(reviews)
        unique_professors = {
            str(review.get("professor", "")).strip().lower()
            for review in reviews
            if str(review.get("professor", "")).strip()
        }
        unique_count = len(unique_professors)

        return (
            f"There are **{total_records} professor detail records** currently indexed "
            f"in this app, covering **{unique_count} unique professors**."
        )

    def _is_latest_review_query(self, message: str) -> bool:
        terms = self._tokenize(message)
        return (
            "latest" in terms
            and ("indexed" in terms or "recent" in terms or "newest" in terms)
            and ("review" in terms or "professor" in terms)
        )

    def _get_latest_local_review(self) -> dict[str, Any] | None:
        reviews = self._load_local_reviews()
        if not reviews:
            return None
        return reviews[-1]

    def _fallback_retrieve_documents(self, message: str) -> list[Document]:
        query_terms = self._tokenize(message)
        documents = [self._review_to_document(review) for review in self._load_local_reviews()]
        scored_documents = []

        for document in documents:
            searchable_text = " ".join(
                str(value)
                for value in [
                    document.page_content,
                    document.metadata.get("professor", ""),
                    document.metadata.get("subject", ""),
                    document.metadata.get("review", ""),
                ]
            )
            document_terms = self._tokenize(searchable_text)
            overlap_score = len(query_terms.intersection(document_terms))
            star_score = float(document.metadata.get("stars") or 0)

            if overlap_score > 0:
                scored_documents.append((overlap_score, star_score, document))

        if not scored_documents:
            scored_documents = [
                (0, float(document.metadata.get("stars") or 0), document)
                for document in documents
            ]

        scored_documents.sort(key=lambda item: (item[0], item[1]), reverse=True)
        return [document for _, _, document in scored_documents[: self.similarity_top_k]]

    def _tokenize(self, text: str) -> set[str]:
        terms = set(re.findall(r"[a-z0-9]+", text.lower()))
        if "cs" in terms or "computer" in terms:
            terms.update({"computer", "science", "programming", "coding", "data", "algorithms"})
        if "easy" in terms:
            terms.update({"clear", "helpful", "fair", "chill", "accessible"})
        if "strongest" in terms or "best" in terms:
            terms.update({"great", "amazing", "excellent", "knowledgeable", "helpful"})
        return terms

    def _format_documents(self, docs: list[Document]) -> str:
        if not docs:
            return "No relevant professor reviews were retrieved."

        return "\n\n---\n\n".join(doc.page_content for doc in docs)

    def _get_chat_history(self) -> list[BaseMessage]:
        with self.history_lock:
            return list(self.chat_history)

    def _append_chat_history(self, user_message: str, ai_message: str) -> None:
        with self.history_lock:
            self.chat_history.extend(
                [
                    HumanMessage(content=user_message),
                    AIMessage(content=ai_message),
                ]
            )
            self.chat_history = self.chat_history[-12:]

    def _load_upserted_hashes(self) -> set[str]:
        try:
            with self.hash_store_path.open("r", encoding="utf-8") as file:
                return set(json.load(file))
        except (FileNotFoundError, json.JSONDecodeError):
            return set()

    def _get_namespace_vector_count(self) -> int | None:
        try:
            stats = self.pinecone_index.describe_index_stats()
            stats_data = stats.to_dict() if hasattr(stats, "to_dict") else stats
            namespaces = stats_data.get("namespaces", {})
            namespace_stats = namespaces.get(self.namespace, {})
            return namespace_stats.get("vector_count", 0)
        except Exception as exc:
            logger.warning("Could not read Pinecone namespace stats: %s", exc)
            return None

    def _save_upserted_hashes(self, hashes: set[str]) -> None:
        with self.hash_store_path.open("w", encoding="utf-8") as file:
            json.dump(sorted(hashes), file, indent=2)

    def _compute_hash(self, entry: dict[str, Any]) -> str:
        return hashlib.md5(json.dumps(entry, sort_keys=True).encode()).hexdigest()

    def _set_model_cache_dir(self, cache_dir: str) -> None:
        expanded_cache_dir = os.path.expanduser(os.path.expandvars(cache_dir))
        os.makedirs(expanded_cache_dir, exist_ok=True)
        os.environ["CACHE_DIR"] = expanded_cache_dir
        os.environ["HF_HOME"] = expanded_cache_dir
        os.environ["SENTENCE_TRANSFORMERS_HOME"] = expanded_cache_dir


class _StreamingChatResponse:
    def __init__(self, response_gen: Generator[str, None, None]) -> None:
        self.response_gen = response_gen
