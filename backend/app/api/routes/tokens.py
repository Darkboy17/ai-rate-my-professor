from fastapi import APIRouter, Depends

from app.core.dependencies import get_token_service
from app.services.token_service import TokenService

router = APIRouter(tags=["tokens"])


@router.get("/token-status/")
async def get_token_status(
    token_service: TokenService = Depends(get_token_service),
) -> dict:
    return token_service.get_status()
