import datetime as dt
from datetime import date, datetime, time
from typing import Annotated

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints, field_validator

from app.models.reservation import ReservationStatus
from app.schemas.common import ClockTime, NameStr, PhoneStr

SpecialRequest = Annotated[str, StringConstraints(strip_whitespace=True, max_length=300)] | None


def round_to_minute(value: time) -> time:
    return value.replace(second=0, microsecond=0, tzinfo=None)


# ========== Requests ==========


class ReservationCreate(BaseModel):
    customer_name: NameStr
    email: EmailStr
    phone: PhoneStr
    reservation_date: date
    reservation_time: time
    guests: int = Field(ge=1, le=100)
    special_request: SpecialRequest = None

    @field_validator("reservation_time")
    @classmethod
    def drop_seconds(cls, value: time) -> time:
        return round_to_minute(value)

    @field_validator("special_request")
    @classmethod
    def empty_to_none(cls, value: str | None) -> str | None:
        return value or None


class ReservationUpdate(BaseModel):
    customer_name: NameStr | None = None
    email: EmailStr | None = None
    phone: PhoneStr | None = None
    reservation_date: date | None = None
    reservation_time: time | None = None
    guests: int | None = Field(default=None, ge=1, le=100)
    special_request: SpecialRequest = None

    @field_validator("reservation_time")
    @classmethod
    def drop_seconds(cls, value: time | None) -> time | None:
        return round_to_minute(value) if value else value


class ReservationCancelRequest(BaseModel):
    email: EmailStr


# ========== Responses ==========


class ReservationPublic(BaseModel):
    """What the customer sees — no email or phone, looked up by reference."""

    model_config = ConfigDict(from_attributes=True)

    reference: str
    customer_name: str
    reservation_date: date
    reservation_time: ClockTime
    guests: int
    special_request: str | None
    status: ReservationStatus
    duration_minutes: int
    created_at: datetime


class ReservationAdmin(ReservationPublic):
    id: int
    email: str
    phone: str
    updated_at: datetime


# ========== Availability ==========


class SlotAvailability(BaseModel):
    time: str
    remaining_seats: int
    is_available: bool


class AvailabilityResponse(BaseModel):
    date: dt.date
    guests: int
    available_slots: list[str]
    slots: list[SlotAvailability]
    reason: str | None = None
