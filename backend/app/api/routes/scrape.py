from fastapi import APIRouter, Depends

from app.core.dependencies import get_scrape_service
from app.schemas.scrape import ScrapeRequest, ScrapeResponse
from app.services.scrape_service import ScrapeService

router = APIRouter(tags=["scrape"])


@router.post("/scrape/", response_model=ScrapeResponse)
async def scrape_data(
    request: ScrapeRequest,
    scrape_service: ScrapeService = Depends(get_scrape_service),
) -> ScrapeResponse:
    return scrape_service.scrape_and_index(request.url)
