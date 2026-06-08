from datetime import datetime, timezone
from typing import Any
from uuid import uuid4


class DuplicateUserError(Exception):
    pass


class UserRepository:
    def __init__(self, users_collection) -> None:
        self.users = users_collection
        self.users.create_index("email", unique=True)

    def create_user(self, *, name: str, email: str, password_hash: str) -> dict[str, Any]:
        now = datetime.now(timezone.utc)
        document = {
            "id": uuid4().hex,
            "name": name.strip(),
            "email": email.lower(),
            "password_hash": password_hash,
            "refresh_tokens": [],
            "created_at": now,
            "updated_at": now,
        }

        try:
            result = self.users.insert_one(document)
        except Exception as exc:
            if exc.__class__.__name__ == "DuplicateKeyError":
                raise DuplicateUserError from exc
            raise

        document["_id"] = result.inserted_id
        return document

    def find_by_email(self, email: str) -> dict[str, Any] | None:
        return self.users.find_one({"email": email.lower()})

    def find_by_id(self, user_id: str) -> dict[str, Any] | None:
        return self.users.find_one({"id": user_id})

    def add_refresh_token(
        self,
        *,
        user_id: str,
        token_hash: str,
        token_id: str,
        expires_at: datetime,
    ) -> None:
        self.users.update_one(
            {"id": user_id},
            {
                "$push": {
                    "refresh_tokens": {
                        "token_hash": token_hash,
                        "token_id": token_id,
                        "expires_at": expires_at,
                        "created_at": datetime.now(timezone.utc),
                    }
                },
                "$set": {"updated_at": datetime.now(timezone.utc)},
            },
        )

    def remove_refresh_token(self, *, user_id: str, token_hash: str) -> None:
        self.users.update_one(
            {"id": user_id},
            {
                "$pull": {"refresh_tokens": {"token_hash": token_hash}},
                "$set": {"updated_at": datetime.now(timezone.utc)},
            },
        )

    def has_refresh_token(self, *, user: dict[str, Any], token_hash: str, token_id: str) -> bool:
        now = datetime.now(timezone.utc)
        for token in user.get("refresh_tokens", []):
            expires_at = token.get("expires_at")
            if expires_at and expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)

            if (
                token.get("token_hash") == token_hash
                and token.get("token_id") == token_id
                and expires_at
                and expires_at > now
            ):
                return True
        return False
