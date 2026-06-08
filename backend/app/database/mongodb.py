from app.core.config import Settings


def create_mongodb_database(settings: Settings):
    if not settings.mongodb_uri:
        return None

    try:
        from pymongo import MongoClient
    except ModuleNotFoundError as exc:
        raise RuntimeError(
            "pymongo is required for MongoDB Atlas auth. Run: pip install -r requirements.txt"
        ) from exc

    client = MongoClient(settings.mongodb_uri, serverSelectionTimeoutMS=5000)
    client.admin.command("ping")
    return client[settings.mongodb_database]
