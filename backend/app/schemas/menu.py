from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from app.schemas.common import Price, PriceInput, UrlStr

CategoryName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=100)]
ItemName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]
ItemDescription = Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=1000)]
OptionalText = Annotated[str, StringConstraints(strip_whitespace=True, max_length=500)] | None


# ========== Categories ==========


class CategoryCreate(BaseModel):
    name: CategoryName
    description: OptionalText = None
    display_order: int = Field(default=0, ge=0)
    is_active: bool = True


class CategoryUpdate(BaseModel):
    name: CategoryName | None = None
    description: OptionalText = None
    display_order: int | None = Field(default=None, ge=0)
    is_active: bool | None = None


class CategoryPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None
    display_order: int


class CategoryAdmin(CategoryPublic):
    is_active: bool
    created_at: datetime
    updated_at: datetime


# ========== Menu items ==========


class MenuItemCreate(BaseModel):
    category_id: int
    name: ItemName
    description: ItemDescription
    price: PriceInput
    image_url: UrlStr = None
    is_available: bool = True
    is_signature: bool = False
    display_order: int = Field(default=0, ge=0)


class MenuItemUpdate(BaseModel):
    category_id: int | None = None
    name: ItemName | None = None
    description: ItemDescription | None = None
    price: PriceInput | None = None
    image_url: UrlStr = None
    is_available: bool | None = None
    is_signature: bool | None = None
    display_order: int | None = Field(default=None, ge=0)


class MenuItemAvailability(BaseModel):
    is_available: bool


class MenuItemPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: int
    name: str
    description: str
    price: Price
    image_url: str | None
    is_signature: bool
    display_order: int


class MenuItemAdmin(MenuItemPublic):
    is_available: bool
    created_at: datetime
    updated_at: datetime


# ========== Grouped menu ==========


class CategoryWithItems(CategoryPublic):
    items: list[MenuItemPublic]


class MenuResponse(BaseModel):
    categories: list[CategoryWithItems]
