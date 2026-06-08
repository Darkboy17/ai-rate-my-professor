from pydantic import BaseModel


class ChatHistoryMessage(BaseModel):
    sender: str
    text: str


class ChatRequest(BaseModel):
    query: str
    history: list[ChatHistoryMessage] = []


class TokenUsage(BaseModel):
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int


class DailyTokenStatus(BaseModel):
    total_used_today: int
    remaining_tokens: int
    daily_limit: int


class ChatResponse(BaseModel):
    response: str
    token_usage: TokenUsage
    daily_token_status: DailyTokenStatus
