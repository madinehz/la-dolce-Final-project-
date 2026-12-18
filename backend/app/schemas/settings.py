from datetime import datetime
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, EmailStr, Field, StringConstraints, model_validator

from app.schemas.common import NameStr, PhoneStr
from app.services.booking_rules import WEEKDAYS, parse_clock

CLOCK_PATTERN = r"^(([01]\d|2[0-3]):[0-5]\d|24:00)$"

Weekday = Literal["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]


# ========== Opening hours ==========


class OpeningHoursDay(BaseModel):
    day: Weekday
    open: str | None = Field(default=None, pattern=CLOCK_PATTERN)
    close: str | None = Field(default=None, pattern=CLOCK_PATTERN)
    is_closed: bool = False

    @model_validator(mode="after")
    def check_times(self) -> "OpeningHoursDay":
        if self.is_closed:
            return self
        if not self.open or not self.close:
            raise ValueError(f"Opening and closing times are required for {self.day}.")
        if parse_clock(self.open) >= parse_clock(self.close):
            raise ValueError(f"Closing time must be after opening time on {self.day}.")
        return self


def check_full_week(days: list[OpeningHoursDay]) -> list[OpeningHoursDay]:
    names = [day.day for day in days]
    if sorted(names, key=WEEKDAYS.index) != list(WEEKDAYS):
        raise ValueError("Opening hours must list each day of the week exactly once.")
    return sorted(days, key=lambda day: WEEKDAYS.index(day.day))


OpeningHours = Annotated[list[OpeningHoursDay], AfterValidator(check_full_week)]


# ========== Responses ==========


class SettingsPublic(BaseModel):
    """Only information that is safe to show on the website."""

    model_config = ConfigDict(from_attributes=True)

    restaurant_name: str
    description: str | None
    address: str
    phone: str
    email: str
    opening_hours: list[OpeningHoursDay]
    timezone: str
    reservation_duration_minutes: int
    slot_interval_minutes: int
    minimum_guests: int
    maximum_guests: int
    minimum_advance_minutes: int
    maximum_advance_days: int
    cancellation_deadline_minutes: int


class SettingsAdmin(SettingsPublic):
    last_seating_offset_minutes: int
    maximum_guests_per_slot: int
    pending_hold_minutes: int
    auto_confirm_max_guests: int
    updated_at: datetime


# ========== Admin update (every field optional) ==========


class SettingsUpdate(BaseModel):
    restaurant_name: NameStr | None = None
    description: Annotated[str, StringConstraints(strip_whitespace=True, max_length=1000)] | None = None
    address: Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=255)] | None = None
    phone: PhoneStr | None = None
    email: EmailStr | None = None
    opening_hours: OpeningHours | None = None
    timezone: str | None = Field(default=None, max_length=64)
    reservation_duration_minutes: int | None = Field(default=None, ge=15, le=480)
    slot_interval_minutes: int | None = Field(default=None, ge=5, le=120)
    last_seating_offset_minutes: int | None = Field(default=None, ge=0, le=480)
    minimum_guests: int | None = Field(default=None, ge=1, le=100)
    maximum_guests: int | None = Field(default=None, ge=1, le=100)
    maximum_guests_per_slot: int | None = Field(default=None, ge=1, le=1000)
    minimum_advance_minutes: int | None = Field(default=None, ge=0, le=10080)
    maximum_advance_days: int | None = Field(default=None, ge=1, le=365)
    cancellation_deadline_minutes: int | None = Field(default=None, ge=0, le=10080)
    pending_hold_minutes: int | None = Field(default=None, ge=0, le=10080)
    auto_confirm_max_guests: int | None = Field(default=None, ge=0, le=100)
