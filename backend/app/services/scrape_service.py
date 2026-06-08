import logging

import requests
from fastapi import HTTPException

from app.core.config import Settings
from app.repositories.review_repository import ReviewRepository
from app.schemas.scrape import ScrapeResponse
from app.utils.rate_my_professors import parse_professor_page

logger = logging.getLogger(__name__)


class ScrapeService:
    def __init__(
        self,
        pinecone_client,
        rag_chatbot,
        review_repository: ReviewRepository,
        settings: Settings,
    ) -> None:
        self.pinecone_client = pinecone_client
        self.rag_chatbot = rag_chatbot
        self.review_repository = review_repository
        self.settings = settings

    @property
    def is_ready(self) -> bool:
        return self.rag_chatbot is not None and self.pinecone_client is not None

    def scrape_and_index(self, url: str) -> ScrapeResponse:
        try:
            scraped_data = parse_professor_page(url)

            if self.review_repository.exists(scraped_data):
                self.rag_chatbot.refresh_index()
                return ScrapeResponse(
                    ratingsData=scraped_data,
                    message="Duplicate entry found. No upsertion will be done.",
                    code=300,
                )

            self.review_repository.add(scraped_data)
            self.rag_chatbot.index_review(scraped_data)
            self.rag_chatbot.refresh_index()

            return ScrapeResponse(
                ratingsData=scraped_data,
                message="Data scraped successfully",
                code=100,
            )
        except requests.RequestException:
            raise HTTPException(
                status_code=500,
                detail="There was an error processing your request. Please check the URL or try again later.",
            )
        except HTTPException:
            raise
        except Exception as exc:
            logger.error("Scrape error: %s", exc)
            raise HTTPException(status_code=500, detail=f"An error occurred: {str(exc)}")
