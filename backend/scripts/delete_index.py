import os

from dotenv import load_dotenv
from pinecone import Pinecone


DEFAULT_INDEX_NAME = "professor-reviews-index"


def delete_pinecone_index(index_name: str = DEFAULT_INDEX_NAME) -> None:
    try:
        load_dotenv()

        pc = Pinecone(
            api_key=os.getenv("PINECONE_API_KEY"),
            environment=os.getenv("PINECONE_ENVIRONMENT"),
        )

        if index_name in pc.list_indexes().names():
            pc.delete_index(index_name)
            print(f"Successfully deleted index: {index_name}")
            return

        print(f"Index '{index_name}' does not exist")
    except Exception as exc:
        print(f"An error occurred while deleting the index: {str(exc)}")


if __name__ == "__main__":
    delete_pinecone_index(os.getenv("PINECONE_INDEX_NAME", DEFAULT_INDEX_NAME))
