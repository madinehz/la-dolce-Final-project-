import re


def normalize_phone(value: str) -> str:
    """'+90 (532) 123-4567' -> '+905321234567' — used to compare phone numbers."""
    digits = re.sub(r"\D", "", value)
    return f"+{digits}" if value.strip().startswith("+") else digits


def normalize_email(value: str) -> str:
    return value.strip().lower()
