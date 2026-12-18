from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, EmailStr, StringConstraints

from app.schemas.common import NameStr

MessageText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=10, max_length=2000)]


class ContactCreate(BaseModel):
    name: NameStr
    email: EmailStr
    message: MessageText


class ContactReceipt(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class ContactRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    message: str
    is_read: bool
    created_at: datetime


class ReadStatusUpdate(BaseModel):
    is_read: bool = True
