import logging

from app.core.config import Settings
from app.database.mongodb import create_mongodb_database
from app.database.pinecone import create_pinecone_client
from app.repositories.review_repository import ReviewRepository
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService
from app.services.chat_service import ChatService
from app.services.scrape_service import ScrapeService
from app.services.token_service import TokenService

logger = logging.getLogger(__name__)


def configure_services(app, settings: Settings) -> None:
    from app.services.rag_chatbot import RAGChatbot
    from app.services.token_tracker import TokenTracker

    pinecone_client = None
    rag_chatbot = None
    user_repository = None

    try:
        pinecone_client = create_pinecone_client(settings)
    except Exception as exc:
        logger.error("Failed to initialize Pinecone client: %s", exc)

    try:
        rag_chatbot = RAGChatbot(
            data_dir=str(settings.data_dir),
            pinecone_index_name=settings.pinecone_index_name,
            tracking_file=str(settings.token_usage_file),
        )
    except Exception as exc:
        logger.error("Failed to initialize RAG chatbot: %s", exc)

    try:
        token_tracker = TokenTracker(usage_file=str(settings.token_usage_file))
    except Exception as exc:
        logger.error("Failed to initialize token tracker: %s", exc)
        token_tracker = None

    try:
        mongodb_database = create_mongodb_database(settings)
        if mongodb_database is not None:
            user_repository = UserRepository(
                mongodb_database[settings.mongodb_users_collection]
            )
    except Exception as exc:
        logger.error("Failed to initialize MongoDB auth repository: %s", exc)

    review_repository = ReviewRepository(settings.reviews_file)

    app.state.auth_service = AuthService(user_repository, settings)
    app.state.chat_service = ChatService(rag_chatbot)
    app.state.scrape_service = ScrapeService(
        pinecone_client=pinecone_client,
        rag_chatbot=rag_chatbot,
        review_repository=review_repository,
        settings=settings,
    )
    app.state.token_service = TokenService(token_tracker)
