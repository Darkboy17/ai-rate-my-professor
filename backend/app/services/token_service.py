class TokenService:
    def __init__(self, token_tracker) -> None:
        self.token_tracker = token_tracker

    def get_status(self) -> dict:
        if self.token_tracker is None:
            return {"status": "Token tracker not initialized"}

        try:
            return {
                "usage_data": self.token_tracker.usage_data,
                "remaining_tokens": self.token_tracker.get_remaining_tokens(),
                "daily_limit": self.token_tracker.daily_limit,
            }
        except Exception as exc:
            return {"error": str(exc)}
