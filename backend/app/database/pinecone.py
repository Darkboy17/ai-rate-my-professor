import certifi
from pinecone import Pinecone

from app.core.config import Settings


def create_pinecone_client(settings: Settings) -> Pinecone:
    return Pinecone(
        api_key=settings.pinecone_api_key,
        ssl_ca_certs=certifi.where(),
    )
