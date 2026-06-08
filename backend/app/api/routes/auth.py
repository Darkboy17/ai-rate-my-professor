from fastapi import APIRouter, Depends, Header, HTTPException, status

from app.core.dependencies import get_auth_service
from app.schemas.auth import AuthResponse, AuthUser, LoginRequest, RefreshTokenRequest, RegisterRequest
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(
    request: RegisterRequest,
    auth_service: AuthService = Depends(get_auth_service),
) -> AuthResponse:
    return auth_service.register(
        name=request.name,
        email=request.email,
        password=request.password,
    )


@router.post("/login", response_model=AuthResponse)
def login(
    request: LoginRequest,
    auth_service: AuthService = Depends(get_auth_service),
) -> AuthResponse:
    return auth_service.login(email=request.email, password=request.password)


@router.post("/refresh", response_model=AuthResponse)
def refresh(
    request: RefreshTokenRequest,
    auth_service: AuthService = Depends(get_auth_service),
) -> AuthResponse:
    return auth_service.refresh(request.refresh_token)


@router.post("/logout")
def logout(
    request: RefreshTokenRequest,
    auth_service: AuthService = Depends(get_auth_service),
) -> dict[str, str]:
    return auth_service.logout(request.refresh_token)


@router.get("/me", response_model=AuthUser)
def me(
    authorization: str | None = Header(default=None),
    auth_service: AuthService = Depends(get_auth_service),
) -> AuthUser:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token.")

    return auth_service.get_user_from_access_token(authorization.split(" ", 1)[1])
