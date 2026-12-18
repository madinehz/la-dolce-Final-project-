import re
from datetime import time
from decimal import Decimal
from typing import Annotated, Generic, TypeVar

from pydantic import AfterValidator, BaseModel, Field, PlainSerializer, StringConstraints

T = TypeVar("T")

PHONE_PATTERN = re.compile(r"^\+?[\d\s()\-]{7,25}$")


# ========== Reusable field types ==========


def validate_phone(value: str) -> str:
    value = value.strip()
    digits = re.sub(r"\D", "", value)
    if not PHONE_PATTERN.match(value) or not 7 <= len(digits) <= 15:
        raise ValueError("Please enter a valid phone number.")
    return value


def validate_http_url(value: str | None) -> str | None:
    if value is None:
        return None
    value = value.strip()
    if not value:
        return None
    if not value.startswith(("http://", "https://")):
        raise ValueError("The URL must start with http:// or https://")
    return value


NameStr = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]
PhoneStr = Annotated[str, Field(max_length=30), AfterValidator(validate_phone)]
UrlStr = Annotated[Annotated[str, Field(max_length=500)] | None, AfterValidator(validate_http_url)]

# Prices travel as JSON numbers (24.5), not strings.
Price = Annotated[Decimal, PlainSerializer(float, return_type=float, when_used="json")]
PriceInput = Annotated[Decimal, Field(gt=0, max_digits=10, decimal_places=2)]

# Times travel as "HH:MM".
ClockTime = Annotated[time, PlainSerializer(lambda value: value.strftime("%H:%M"), return_type=str, when_used="json")]


# ========== Shared response shapes ==========


class Page(BaseModel, Generic[T]):
    items: list[T]
    total: int
    page: int
    page_size: int


class DetailResponse(BaseModel):
    detail: str
