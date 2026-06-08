from dataclasses import dataclass, field
from pathlib import Path
import os

from dotenv import load_dotenv


APP_DIR = Path(__file__).resolve().parents[1]
BACKEND_DIR = APP_DIR.parent


@dataclass(frozen=True)
class Settings:
    app_name: str = "AI Rate My Professor API"
    cors_origins: list[str] = field(default_factory=list)
    data_dir: Path = APP_DIR / "data"
    reviews_file: Path = APP_DIR / "data" / "reviews.json"
    pinecone_index_name: str = "professor-reviews-index"
    pinecone_environment: str | None = None
    pinecone_api_key: str | None = None
    token_usage_file: Path = BACKEND_DIR / "token_usage.json"
    mongodb_uri: str | None = None
    mongodb_database: str = "ai_rate_my_prof"
    mongodb_users_collection: str = "users"
    jwt_secret_key: str | None = None
    jwt_access_token_minutes: int = 15
    jwt_refresh_token_days: int = 30


def get_settings() -> Settings:
    load_dotenv()
    data_dir = Path(os.getenv("DATA_DIR", APP_DIR / "data"))
    reviews_file = Path(os.getenv("REVIEWS_FILE", data_dir / "reviews.json"))
    token_usage_file = Path(os.getenv("TOKEN_USAGE_FILE", BACKEND_DIR / "token_usage.json"))

    cors_origins = [
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "").split(",")
        if origin.strip()
    ] or [
        "https://ai-rate-my-professor-ten-psi.vercel.app",
        "https://ai-rate-my-professor-git-master-darkboy17s-projects.vercel.app",
        "https://ai-rate-my-professor-6nzo0fkaa-darkboy17s-projects.vercel.app",
        "http://localhost:3000",
    ]

    return Settings(
        cors_origins=cors_origins,
        data_dir=data_dir,
        reviews_file=reviews_file,
        pinecone_environment=os.getenv("PINECONE_ENVIRONMENT"),
        pinecone_api_key=os.getenv("PINECONE_API_KEY"),
        token_usage_file=token_usage_file,
        mongodb_uri=os.getenv("MONGODB_URI"),
        mongodb_database=os.getenv("MONGODB_DATABASE", "ai_rate_my_prof"),
        mongodb_users_collection=os.getenv("MONGODB_USERS_COLLECTION", "users"),
        jwt_secret_key=os.getenv("JWT_SECRET_KEY"),
        jwt_access_token_minutes=int(os.getenv("JWT_ACCESS_TOKEN_MINUTES", "15")),
        jwt_refresh_token_days=int(os.getenv("JWT_REFRESH_TOKEN_DAYS", "30")),
    )
