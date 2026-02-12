from __future__ import annotations

import re

WORD_PATTERN = re.compile(r"\S+")


def chunk_text(text: str, chunk_size: int = 1) -> list[str]:
    """Split input text into visual chunks for focus reading."""
    chunk_size = max(1, int(chunk_size))
    words = WORD_PATTERN.findall(text)
    return [" ".join(words[i : i + chunk_size]) for i in range(0, len(words), chunk_size)]
