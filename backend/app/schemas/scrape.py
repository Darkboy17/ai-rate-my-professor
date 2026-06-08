from typing import Any

from pydantic import BaseModel


class ScrapeRequest(BaseModel):
    url: str


class ScrapeResponse(BaseModel):
    ratingsData: Any
    message: str
    code: int
