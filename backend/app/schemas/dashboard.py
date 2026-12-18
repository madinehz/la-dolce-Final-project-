import datetime as dt

from pydantic import BaseModel


class DailyLoad(BaseModel):
    date: dt.date
    reservations: int
    guests: int


class DashboardSummary(BaseModel):
    today_reservations: int
    today_guests: int
    upcoming_reservations: int
    pending_reservations: int
    unread_messages: int
    next_7_days: list[DailyLoad]
