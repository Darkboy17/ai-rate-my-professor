import json
from typing import Any


def sse_message(data: dict[str, Any], event: str | None = None) -> str:
    prefix = f"event: {event}\n" if event else ""
    return f"{prefix}data: {json.dumps(data)}\n\n"


def sse_done() -> str:
    return "event: done\ndata: {}\n\n"


def sse_error(message: str) -> str:
    return sse_message({"message": message}, event="error")
