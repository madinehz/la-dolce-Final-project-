import datetime as dt
from typing import Annotated

from pydantic import BaseModel, ConfigDict, StringConstraints, model_validator

from app.schemas.common import ClockTime

Reason = Annotated[str, StringConstraints(strip_whitespace=True, max_length=255)] | None


# ========== Closed dates ==========


class ClosedDateCreate(BaseModel):
    date: dt.date
    reason: Reason = None


class ClosedDateRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    date: dt.date
    reason: str | None
    created_at: dt.datetime


# ========== Reservation blocks ==========


class ReservationBlockCreate(BaseModel):
    date: dt.date
    start_time: dt.time
    end_time: dt.time
    reason: Reason = None

    @model_validator(mode="after")
    def check_range(self) -> "ReservationBlockCreate":
        self.start_time = self.start_time.replace(second=0, microsecond=0, tzinfo=None)
        self.end_time = self.end_time.replace(second=0, microsecond=0, tzinfo=None)
        if self.end_time <= self.start_time:
            raise ValueError("End time must be after start time.")
        return self


class ReservationBlockRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    date: dt.date
    start_time: ClockTime
    end_time: ClockTime
    reason: str | None
    created_at: dt.datetime
