from fastapi import HTTPException, Request

from app.services.chat_service import ChatService
from app.services.auth_service import AuthService
from app.services.scrape_service import ScrapeService
from app.services.token_service import TokenService


def get_chat_service(request: Request) -> ChatService:
    service = getattr(request.app.state, "chat_service", None)
    if service is None or not service.is_ready:
        raise HTTPException(status_code=500, detail="Chat service is not initialized")
    return service


def get_scrape_service(request: Request) -> ScrapeService:
    service = getattr(request.app.state, "scrape_service", None)
    if service is None or not service.is_ready:
        raise HTTPException(status_code=500, detail="Scrape service is not initialized")
    return service


def get_token_service(request: Request) -> TokenService:
    service = getattr(request.app.state, "token_service", None)
    if service is None:
        raise HTTPException(status_code=500, detail="Token service is not initialized")
    return service


def get_auth_service(request: Request) -> AuthService:
    service = getattr(request.app.state, "auth_service", None)
    if service is None:
        raise HTTPException(status_code=500, detail="Auth service is not initialized")
    return service
