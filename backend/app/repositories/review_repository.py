import json
from pathlib import Path
from typing import Any


class ReviewRepository:
    def __init__(self, reviews_file: Path) -> None:
        self.reviews_file = reviews_file

    def load_reviews(self) -> dict[str, list[dict[str, Any]]]:
        with self.reviews_file.open("r", encoding="utf-8") as file:
            return json.load(file)

    def save_reviews(self, reviews_data: dict[str, list[dict[str, Any]]]) -> None:
        with self.reviews_file.open("w", encoding="utf-8") as file:
            json.dump(reviews_data, file, indent=4)

    def exists(self, review: dict[str, Any]) -> bool:
        reviews_data = self.load_reviews()
        return any(
            stored_review["professor"] == review["professor"]
            and stored_review["subject"] == review["subject"]
            for stored_review in reviews_data["reviews"]
        )

    def add(self, review: dict[str, Any]) -> None:
        reviews_data = self.load_reviews()
        reviews_data["reviews"].append(review)
        self.save_reviews(reviews_data)
