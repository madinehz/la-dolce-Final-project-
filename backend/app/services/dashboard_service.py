import datetime as dt

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import ContactMessage, Reservation, ReservationStatus
from app.schemas.dashboard import DailyLoad, DashboardSummary
from app.services.settings_service import get_booking_rules

ACTIVE = [ReservationStatus.PENDING, ReservationStatus.CONFIRMED]


def get_summary(db: Session, now_utc: dt.datetime) -> DashboardSummary:
    today = now_utc.astimezone(get_booking_rules(db).timezone).date()
    week_end = today + dt.timedelta(days=6)

    rows = db.execute(
        select(Reservation.reservation_date, func.count(Reservation.id), func.coalesce(func.sum(Reservation.guests), 0))
        .where(
            Reservation.reservation_date.between(today, week_end),
            Reservation.status.in_(ACTIVE),
        )
        .group_by(Reservation.reservation_date)
    ).all()
    per_day = {row[0]: (row[1], int(row[2])) for row in rows}

    next_7_days = [
        DailyLoad(date=day, reservations=per_day.get(day, (0, 0))[0], guests=per_day.get(day, (0, 0))[1])
        for day in (today + dt.timedelta(days=offset) for offset in range(7))
    ]

    upcoming = db.scalar(
        select(func.count(Reservation.id)).where(Reservation.reservation_date >= today, Reservation.status.in_(ACTIVE))
    )
    pending = db.scalar(
        select(func.count(Reservation.id)).where(
            Reservation.reservation_date >= today, Reservation.status == ReservationStatus.PENDING
        )
    )
    unread = db.scalar(select(func.count(ContactMessage.id)).where(ContactMessage.is_read.is_(False)))

    return DashboardSummary(
        today_reservations=next_7_days[0].reservations,
        today_guests=next_7_days[0].guests,
        upcoming_reservations=upcoming or 0,
        pending_reservations=pending or 0,
        unread_messages=unread or 0,
        next_7_days=next_7_days,
    )
