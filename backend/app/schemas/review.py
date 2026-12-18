from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from app.schemas.common import NameStr, UrlStr

ReviewText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=10, max_length=1000)]
Rating = Annotated[int, Field(ge=1, le=5)]


class ReviewCreate(BaseModel):
    customer_name: NameStr
    rating: Rating
    review_text: ReviewText
    avatar_url: UrlStr = None
    is_visible: bool = True


class ReviewUpdate(BaseModel):
    customer_name: NameStr | None = None
    rating: Rating | None = None
    review_text: ReviewText | None = None
    avatar_url: UrlStr = None
    is_visible: bool | None = None


class ReviewVisibility(BaseModel):
    is_visible: bool


class ReviewPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_name: str
    rating: int
    review_text: str
    avatar_url: str | None
    created_at: datetime


class ReviewAdmin(ReviewPublic):
    is_visible: bool
    updated_at: datetime
