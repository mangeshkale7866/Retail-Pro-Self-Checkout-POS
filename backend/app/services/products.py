def item_code_candidates(item_code: str) -> list[str]:
    """Return lookup candidates so inputs like 1, 01, and 001 all resolve."""
    trimmed = item_code.strip()
    candidates = [trimmed]

    if trimmed.isdigit():
        padded = trimmed.zfill(3)
        if padded not in candidates:
            candidates.append(padded)

    return candidates
