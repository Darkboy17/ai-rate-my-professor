from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import HTTPException, status

from app.core.config import Settings
from app.repositories.user_repository import DuplicateUserError, UserRepository
from app.schemas.auth import AuthResponse, AuthTokens, AuthUser
from app.utils.jwt import create_jwt, decode_jwt, hash_token
from app.utils.passwords import hash_password, verify_password


class AuthService:
    def __init__(self, user_repository: UserRepository | None, settings: Settings) -> None:
        self.user_repository = user_repository
        self.settings = settings

    @property
    def is_ready(self) -> bool:
        return self.user_repository is not None and bool(self.settings.jwt_secret_key)

    def register(self, *, name: str, email: str, password: str) -> AuthResponse:
        self._ensure_ready()

        try:
            user = self.user_repository.create_user(
                name=name,
                email=email,
                password_hash=hash_password(password),
            )
        except DuplicateUserError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists.",
            )

        return self._build_auth_response(user)

    def login(self, *, email: str, password: str) -> AuthResponse:
        self._ensure_ready()
        user = self.user_repository.find_by_email(email)

        if not user or not verify_password(password, user.get("password_hash", "")):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password.",
            )

        return self._build_auth_response(user)

    def refresh(self, refresh_token: str) -> AuthResponse:
        self._ensure_ready()
        payload = decode_jwt(
            refresh_token,
            self.settings.jwt_secret_key,
            expected_type="refresh",
        )
        user = self.user_repository.find_by_id(payload["sub"])
        token_hash = hash_token(refresh_token)

        if not user or not self.user_repository.has_refresh_token(
            user=user,
            token_hash=token_hash,
            token_id=payload["jti"],
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token.",
            )

        self.user_repository.remove_refresh_token(user_id=user["id"], token_hash=token_hash)
        return self._build_auth_response(user)

    def logout(self, refresh_token: str) -> dict[str, str]:
        self._ensure_ready()
        payload = decode_jwt(
            refresh_token,
            self.settings.jwt_secret_key,
            expected_type="refresh",
        )
        self.user_repository.remove_refresh_token(
            user_id=payload["sub"],
            token_hash=hash_token(refresh_token),
        )
        return {"message": "Signed out successfully."}

    def get_user_from_access_token(self, access_token: str) -> AuthUser:
        self._ensure_ready()
        payload = decode_jwt(
            access_token,
            self.settings.jwt_secret_key,
            expected_type="access",
        )
        user = self.user_repository.find_by_id(payload["sub"])
        if not user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found.")
        return self._serialize_user(user)

    def _build_auth_response(self, user: dict[str, Any]) -> AuthResponse:
        user_id = user["id"]
        access_token, _, _ = create_jwt(
            subject=user_id,
            token_type="access",
            secret_key=self.settings.jwt_secret_key,
            expires_delta=timedelta(minutes=self.settings.jwt_access_token_minutes),
        )
        refresh_token, refresh_token_id, refresh_expires_at = create_jwt(
            subject=user_id,
            token_type="refresh",
            secret_key=self.settings.jwt_secret_key,
            expires_delta=timedelta(days=self.settings.jwt_refresh_token_days),
        )

        self.user_repository.add_refresh_token(
            user_id=user_id,
            token_hash=hash_token(refresh_token),
            token_id=refresh_token_id,
            expires_at=refresh_expires_at,
        )

        return AuthResponse(
            user=self._serialize_user(user),
            tokens=AuthTokens(
                access_token=access_token,
                refresh_token=refresh_token,
                expires_in=self.settings.jwt_access_token_minutes * 60,
            ),
        )

    def _serialize_user(self, user: dict[str, Any]) -> AuthUser:
        return AuthUser(
            id=user["id"],
            name=user["name"],
            email=user["email"],
            created_at=self._as_utc(user["created_at"]),
        )

    def _as_utc(self, value: datetime) -> datetime:
        if value.tzinfo is None:
            return value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc)

    def _ensure_ready(self) -> None:
        if not self.is_ready:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Auth service is not configured. Set MONGODB_URI and JWT_SECRET_KEY.",
            )
