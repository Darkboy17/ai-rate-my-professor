import logging
from collections.abc import Iterator

from app.schemas.chat import ChatHistoryMessage
from app.utils.sse import sse_done, sse_error, sse_message

logger = logging.getLogger(__name__)


class ChatService:
    def __init__(self, rag_chatbot) -> None:
        self.rag_chatbot = rag_chatbot

    @property
    def is_ready(self) -> bool:
        return self.rag_chatbot is not None

    def stream_response(self, query: str, history: list[ChatHistoryMessage] | None = None) -> Iterator[str]:
        yield ": stream-start\n\n"

        try:
            for token in self.rag_chatbot.stream(query, history=history or []):
                if token:
                    yield sse_message({"token": token})
            yield sse_done()
        except Exception as exc:
            logger.error("Chat streaming error: %s", exc)
            yield sse_error("An error occurred while processing the request.")
