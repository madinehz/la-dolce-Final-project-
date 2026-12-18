import datetime as dt
from dataclasses import dataclass, field

from sqlalchemy import and_, or_, select
from sqlalchemy.orm import Session

from app.core.exceptions import BadRequestError
from app.models import ClosedDate, Reservation, ReservationBlock, ReservationStatus
from app.schemas.reservation import AvailabilityResponse, SlotAvailability
from app.services import booking_rules as rules_engine
from app.services.booking_rules import BookingRules, Occupancy
from app.services.settings_service import get_booking_rules


# ========== What is already happening on a given day ==========


@dataclass
class DaySnapshot:
    closed_reason: str | None = None
    is_closed: bool = False
    blocks: list[tuple[int, int]] = field(default_factory=list)
    occupancies: list[Occupancy] = field(default_factory=list)


def capacity_holding_filter(now_utc: dt.datetime, rules: BookingRules):
    """Confirmed reservations always hold seats.

    Pending reservations hold seats only for `pending_hold_minutes` after they
    were created. After that they stop blocking capacity until an admin
    confirms them (confirming re-checks capacity).
    """
    hold_cutoff = now_utc - dt.timedelta(minutes=rules.pending_hold_minutes)
    return or_(
        Reservation.status == ReservationStatus.CONFIRMED,
        and_(Reservation.status == ReservationStatus.PENDING, Reservation.created_at >= hold_cutoff),
    )


def load_day(
    db: Session,
    day: dt.date,
    rules: BookingRules,
    now_utc: dt.datetime,
    exclude_reservation_id: int | None = None,
) -> DaySnapshot:
    closed = db.scalar(select(ClosedDate).where(ClosedDate.date == day))

    blocks = db.scalars(select(ReservationBlock).where(ReservationBlock.date == day))

    statement = select(Reservation).where(
        Reservation.reservation_date == day,
        capacity_holding_filter(now_utc, rules),
    )
    if exclude_reservation_id is not None:
        statement = statement.where(Reservation.id != exclude_reservation_id)

    occupancies = []
    for reservation in db.scalars(statement):
        start = rules_engine.minutes_of(reservation.reservation_time)
        occupancies.append(Occupancy(start, start + reservation.duration_minutes, reservation.guests))

    return DaySnapshot(
        closed_reason=closed.reason if closed else None,
        is_closed=closed is not None,
        blocks=[
            (rules_engine.minutes_of(block.start_time), rules_engine.minutes_of(block.end_time)) for block in blocks
        ],
        occupancies=occupancies,
    )


# ========== Available time slots for the website ==========


def get_availability(db: Session, day: dt.date, guests: int, now_utc: dt.datetime) -> AvailabilityResponse:
    rules = get_booking_rules(db)
    if not rules.min_guests <= guests <= rules.max_guests:
        raise BadRequestError(f"Please choose between {rules.min_guests} and {rules.max_guests} guests.")

    now_local = now_utc.astimezone(rules.timezone)
    snapshot = load_day(db, day, rules, now_utc)

    problem = rules_engine.check_date(rules, day, now_local.date(), is_closed_date=snapshot.is_closed)
    if problem:
        return AvailabilityResponse(date=day, guests=guests, available_slots=[], slots=[], reason=problem.message)

    earliest = now_local + dt.timedelta(minutes=rules.min_advance_minutes)
    slots: list[SlotAvailability] = []

    for start in rules_engine.generate_slots(rules, day):
        if rules_engine.slot_start(rules, day, start) < earliest:
            continue

        end = start + rules.duration_minutes
        if rules_engine.overlaps_any(snapshot.blocks, start, end):
            remaining = 0
        else:
            remaining = rules_engine.remaining_seats(rules, snapshot.occupancies, start)

        slots.append(
            SlotAvailability(
                time=rules_engine.format_minutes(start),
                remaining_seats=remaining,
                is_available=remaining >= guests,
            )
        )

    available = [slot.time for slot in slots if slot.is_available]
    reason = None
    if not slots:
        reason = "There are no more reservation times available on this day."
    elif not available:
        reason = f"No tables for {guests} guests are left on this day. Please try another date."

    return AvailabilityResponse(date=day, guests=guests, available_slots=available, slots=slots, reason=reason)
