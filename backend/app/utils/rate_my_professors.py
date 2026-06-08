import json
import re
import logging

import certifi
import requests
import urllib3
from bs4 import BeautifulSoup
from fastapi import HTTPException

logger = logging.getLogger(__name__)

REQUEST_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}
REQUEST_TIMEOUT_SECONDS = 15


METADATA_PREFIXES = (
    "Attendance:",
    "Difficulty",
    "For Credit:",
    "Grade:",
    "Quality",
    "Textbook:",
    "Would Take Again:",
)

STOP_COMMENT_LINES = {
    "All courses",
    "Helpful",
    "Load More Ratings",
}


def parse_professor_page(url: str) -> dict:
    page = _fetch_professor_page(url)

    if page.status_code != 200:
        raise HTTPException(status_code=404, detail="Failed to fetch the webpage")

    return parse_professor_html(page.text)


def _fetch_professor_page(url: str) -> requests.Response:
    try:
        return requests.get(
            url,
            headers=REQUEST_HEADERS,
            timeout=REQUEST_TIMEOUT_SECONDS,
            verify=certifi.where(),
        )
    except requests.exceptions.SSLError as exc:
        logger.warning(
            "RateMyProfessors SSL verification failed. Retrying without verification: %s",
            exc,
        )
        urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
        return requests.get(
            url,
            headers=REQUEST_HEADERS,
            timeout=REQUEST_TIMEOUT_SECONDS,
            verify=False,
        )


def parse_professor_html(html: str) -> dict:
    relay_data = _parse_relay_store(html)
    if relay_data:
        return relay_data

    soup = BeautifulSoup(html, "html.parser")
    lines = _extract_text_lines(soup)

    professor_name = _extract_professor_name(soup, lines)
    subject = _extract_subject(lines)
    stars = _extract_overall_rating(lines)
    review = _extract_reviews(lines)

    if not review:
        raise HTTPException(status_code=404, detail="No ratings data found")

    return {
        "professor": f"Prof. {professor_name}",
        "subject": subject,
        "stars": stars,
        "review": review,
    }


def _parse_relay_store(html: str) -> dict | None:
    store = _extract_relay_store(html)
    if not store:
        return None

    teacher = next(
        (
            value
            for value in store.values()
            if isinstance(value, dict) and value.get("__typename") == "Teacher"
        ),
        None,
    )
    if not teacher:
        return None

    ratings = [
        value
        for value in store.values()
        if isinstance(value, dict)
        and value.get("__typename") == "Rating"
        and value.get("comment")
    ]

    if not ratings:
        raise HTTPException(status_code=404, detail="No ratings data found")

    professor_name = " ".join(
        part
        for part in [teacher.get("firstName", ""), teacher.get("lastName", "")]
        if part
    ).strip()
    subject = (teacher.get("department") or "").strip()
    stars = teacher.get("avgRating")

    if not professor_name:
        raise HTTPException(status_code=404, detail="No professor name found")
    if not subject:
        raise HTTPException(status_code=404, detail="No subject found")
    if stars is None:
        raise HTTPException(status_code=404, detail="No rating score found")

    review = "\n\n".join(_format_relay_rating(rating) for rating in ratings[:5])

    return {
        "professor": f"Prof. {professor_name}",
        "subject": subject,
        "stars": float(stars),
        "review": review,
    }


def _extract_relay_store(html: str) -> dict | None:
    marker = "window.__RELAY_STORE__"
    marker_index = html.find(marker)
    if marker_index == -1:
        return None

    start = html.find("{", marker_index)
    if start == -1:
        return None

    end = _find_json_object_end(html, start)
    if end is None:
        return None

    try:
        return json.loads(html[start:end])
    except json.JSONDecodeError:
        logger.warning("Failed to parse RateMyProfessors Relay store JSON")
        return None


def _find_json_object_end(text: str, start: int) -> int | None:
    depth = 0
    in_string = False
    escaped = False

    for index, char in enumerate(text[start:], start):
        if in_string:
            if escaped:
                escaped = False
            elif char == "\\":
                escaped = True
            elif char == '"':
                in_string = False
            continue

        if char == '"':
            in_string = True
        elif char == "{":
            depth += 1
        elif char == "}":
            depth -= 1
            if depth == 0:
                return index + 1

    return None


def _format_relay_rating(rating: dict) -> str:
    details = []

    if rating.get("class"):
        details.append(f"Course: {rating['class']}")
    if rating.get("clarityRating") is not None:
        details.append(f"Quality: {rating['clarityRating']}")
    if rating.get("difficultyRating") is not None:
        details.append(f"Difficulty: {rating['difficultyRating']}")
    if rating.get("grade"):
        details.append(f"Grade: {rating['grade']}")
    if rating.get("wouldTakeAgain") is not None:
        details.append(f"Would take again: {'Yes' if rating['wouldTakeAgain'] else 'No'}")

    comment = rating.get("comment", "").strip()
    tags = (rating.get("ratingTags") or "").replace("--", ", ").strip()
    if tags:
        comment = f"{comment} Tags: {tags}"

    if details:
        return f"{'; '.join(details)}. {comment}"

    return comment


def _extract_text_lines(soup: BeautifulSoup) -> list[str]:
    for element in soup(["script", "style", "noscript"]):
        element.decompose()

    return [
        line.strip()
        for line in soup.get_text("\n", strip=True).splitlines()
        if line.strip()
    ]


def _extract_professor_name(soup: BeautifulSoup, lines: list[str]) -> str:
    heading = soup.find("h1")
    if heading:
        name = heading.get_text(" ", strip=True)
        if name:
            return name

    for line in lines:
        match = re.match(r"(.+?)\s+at\s+.+?\s+\|\s+Rate My Professors", line)
        if match:
            return match.group(1).strip()

    for index, line in enumerate(lines):
        if line.startswith("Professor in the ") and index > 0:
            return lines[index - 1].strip()

    raise HTTPException(status_code=404, detail="No professor name found")


def _extract_subject(lines: list[str]) -> str:
    text = " ".join(lines)
    match = re.search(r"Professor in the\s+(.+?)\s+department\b", text, re.IGNORECASE)
    if match:
        return match.group(1).strip()

    for line in lines:
        if " · " in line:
            subject = line.split(" · ", 1)[0].strip()
            if subject:
                return subject

    raise HTTPException(status_code=404, detail="No subject found")


def _extract_overall_rating(lines: list[str]) -> float:
    for index, line in enumerate(lines):
        if line == "/ 5" and index > 0:
            return _parse_float(lines[index - 1], "No rating score found")

    text = " ".join(lines)
    match = re.search(r"\b([0-5](?:\.\d+)?)\s*/\s*5\b", text)
    if match:
        return float(match.group(1))

    raise HTTPException(status_code=404, detail="No rating score found")


def _extract_reviews(lines: list[str]) -> str:
    comments = []

    for index, line in enumerate(lines):
        if not line.startswith("Textbook:"):
            continue

        comment_parts = []
        for candidate in lines[index + 1:]:
            if _is_comment_boundary(candidate):
                break
            if _looks_like_rating_metadata(candidate):
                continue
            comment_parts.append(candidate)

        comment = " ".join(comment_parts).strip()
        if len(comment) >= 20:
            comments.append(comment)

        if len(comments) >= 5:
            break

    if comments:
        return "\n\n".join(comments)

    tags = _extract_top_tags(lines)
    if tags:
        return tags

    return ""


def _extract_top_tags(lines: list[str]) -> str:
    for index, line in enumerate(lines):
        if line.endswith("Top Tags") and index + 1 < len(lines):
            return lines[index + 1]
    return ""


def _is_comment_boundary(line: str) -> bool:
    if line in STOP_COMMENT_LINES:
        return True
    if re.match(r"^[A-Z]{2,}\d{2,}", line):
        return True
    if re.match(r"^[A-Z][a-z]{2}\s+\d{1,2}(?:st|nd|rd|th),\s+\d{4}$", line):
        return True
    return False


def _looks_like_rating_metadata(line: str) -> bool:
    return line in {"N/A", "Yes", "No"} or line.startswith(METADATA_PREFIXES)


def _parse_float(value: str, detail: str) -> float:
    try:
        return float(value)
    except ValueError:
        raise HTTPException(status_code=404, detail=detail)
