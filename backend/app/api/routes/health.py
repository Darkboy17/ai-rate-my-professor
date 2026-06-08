from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/")
def welcome() -> dict[str, str]:
    return {"message": "Welcome to the RAG Chatbot API!"}
