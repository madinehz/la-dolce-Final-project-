import datetime as dt
import secrets

from sqlalchemy import func, or_, select, text
from sqlalchemy.orm import Session

from app.core.config import get_settings as get_app_settings
from app.core.exceptions import BadRequestError, ConflictError, NotFoundError
from app.core.logging import get_logger
from app.models import Reservation, ReservationStatus
from app.schemas.reservation import ReservationCreate, ReservationUpdate
from app.services import booking_rules as rules_engine
from app.services import notification_service
from app.services.availability_service import load_day
from app.services.booking_rules import BookingRules
from app.services.settings_service import get_booking_rules, get_settings, to_booking_rules
from app.utils.pagination import paginate
from app.utils.text import normalize_email, normalize_phone
from app.utils.updates import apply_changes, get_changes

logger = get_logger("reservations")

REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

ALLOWED_TRANSITIONS: dict[ReservationStatus, set[ReservationStatus]] = {
    ReservationStatus.PENDING: {ReservationStatus.CONFIRMED, ReservationStatus.CANCELLED},
    ReservationStatus.CONFIRMED: {
        ReservationStatus.CANCELLED,
        ReservationStatus.COMPLETED,
        ReservationStatus.NO_SHOW,
    },
}

EDITABLE_STATUSES = {ReservationStatus.PENDING, ReservationStatus.CONFIRMED}


# ========== Helpers ==========


def new_reference(db: Session) -> str:
    while True:
        reference = "LD-" + "".join(secrets.choice(REFERENCE_ALPHABET) for _ in range(8))
        if db.scalar(select(Reservation.id).where(Reservation.reference == reference)) is None:
            return reference


def lock_day(db: Session, day: dt.date) -> None:
    """Serialize bookings for the same day on PostgreSQL so two requests can't
    both take the last seats. The lock is released when the transaction ends."""
    if db.get_bind().dialect.name == "postgresql":
        db.execute(text("SELECT pg_advisory_xact_lock(:key)"), {"key": day.toordinal()})


def starts_at(rules: BookingRules, reservation: Reservation) -> dt.datetime:
    return rules_engine.slot_start(
        rules, reservation.reservation_date, rules_engine.minutes_of(reservation.reservation_time)
    )


# ========== Business-rule checks ==========


def validate_booking(
    db: Session,
    rules: BookingRules,
    *,
    day: dt.date,
    start_time: dt.time,
    guests: int,
    now_utc: dt.datetime,
    exclude_reservation_id: int | None = None,
    is_customer: bool = True,
) -> None:
    """Every rule a new or edited reservation must pass. Raises on the first failure."""

    # ---------- Rule 2: guest limits ----------
    if not rules.min_guests <= guests <= rules.max_guests:
        raise BadRequestError(f"Please choose between {rules.min_guests} and {rules.max_guests} guests.")

    now_local = now_utc.astimezone(rules.timezone)
    snapshot = load_day(db, day, rules, now_utc, exclude_reservation_id)

    # ---------- Rules 4, 5, 6: past dates, booking window, closed dates ----------
    problem = rules_engine.check_date(
        rules, day, now_local.date(), is_closed_date=snapshot.is_closed, enforce_booking_window=is_customer
    )
    if problem:
        raise (ConflictError if problem.is_conflict else BadRequestError)(problem.message)

    # ---------- Rules 3, 4, 5: opening hours, past times, minimum notice ----------
    start = rules_engine.minutes_of(start_time)
    problem = rules_engine.check_time(rules, day, start, now_local, enforce_min_advance=is_customer)
    if problem:
        raise (ConflictError if problem.is_conflict else BadRequestError)(problem.message)

    # ---------- Rules 7, 8 + capacity: blocks and overlapping reservations ----------
    end = start + rules.duration_minutes
    if rules_engine.overlaps_any(snapshot.blocks, start, end):
        raise ConflictError("The selected time slot is not available.")

    seated = rules_engine.peak_guests(snapshot.occupancies, start, end)
    if seated + guests > rules.capacity:
        remaining = max(0, rules.capacity - seated)
        raise ConflictError(
            f"The selected time slot is not available for {guests} guests "
            f"({remaining} seats left). Please choose another time."
        )


def find_recent_duplicate(db: Session, payload: ReservationCreate, now_utc: dt.datetime) -> Reservation | None:
    window = dt.timedelta(minutes=get_app_settings().duplicate_window_minutes)
    candidates = db.scalars(
        select(Reservation).where(
            func.lower(Reservation.email) == normalize_email(payload.email),
            Reservation.reservation_date == payload.reservation_date,
            Reservation.reservation_time == payload.reservation_time,
            Reservation.status.in_([ReservationStatus.PENDING, ReservationStatus.CONFIRMED]),
            Reservation.created_at >= now_utc - window,
        )
    )
    phone = normalize_phone(payload.phone)
    return next((item for item in candidates if normalize_phone(item.phone) == phone), None)


# ========== Create ==========


def create_reservation(db: Session, payload: ReservationCreate, now_utc: dt.datetime) -> Reservation:
    settings = get_settings(db)
    rules = to_booking_rules(settings)

    lock_day(db, payload.reservation_date)

    duplicate = find_recent_duplicate(db, payload, now_utc)
    if duplicate:
        raise ConflictError(
            f"This reservation was already received a few minutes ago (reference {duplicate.reference})."
        )

    validate_booking(
        db,
        rules,
        day=payload.reservation_date,
        start_time=payload.reservation_time,
        guests=payload.guests,
        now_utc=now_utc,
    )

    status = (
        ReservationStatus.CONFIRMED
        if payload.guests <= settings.auto_confirm_max_guests
        else ReservationStatus.PENDING
    )
    reservation = Reservation(
        reference=new_reference(db),
        customer_name=payload.customer_name,
        email=normalize_email(payload.email),
        phone=payload.phone,
        reservation_date=payload.reservation_date,
        reservation_time=payload.reservation_time,
        guests=payload.guests,
        special_request=payload.special_request,
        status=status,
        duration_minutes=rules.duration_minutes,
        created_at=now_utc,
        updated_at=now_utc,
    )
    db.add(reservation)
    db.commit()
    db.refresh(reservation)

    notification_service.reservation_received(reservation)
    return reservation


# ========== Read ==========


def get_by_reference(db: Session, reference: str) -> Reservation:
    reservation = db.scalar(select(Reservation).where(Reservation.reference == reference.strip().upper()))
    if reservation is None:
        raise NotFoundError("Reservation not found.")
    return reservation


def get_by_id(db: Session, reservation_id: int) -> Reservation:
    reservation = db.get(Reservation, reservation_id)
    if reservation is None:
        raise NotFoundError("Reservation not found.")
    return reservation


def list_reservations(
    db: Session,
    *,
    day: dt.date | None = None,
    date_from: dt.date | None = None,
    date_to: dt.date | None = None,
    status: ReservationStatus | None = None,
    search: str | None = None,
    page: int = 1,
    page_size: int = 20,
) -> tuple[list[Reservation], int]:
    statement = select(Reservation)
    if day:
        statement = statement.where(Reservation.reservation_date == day)
    if date_from:
        statement = statement.where(Reservation.reservation_date >= date_from)
    if date_to:
        statement = statement.where(Reservation.reservation_date <= date_to)
    if status:
        statement = statement.where(Reservation.status == status)
    if search:
        pattern = f"%{search.strip().lower()}%"
        statement = statement.where(
            or_(
                func.lower(Reservation.customer_name).like(pattern),
                func.lower(Reservation.email).like(pattern),
                Reservation.phone.like(pattern),
                func.lower(Reservation.reference).like(pattern),
            )
        )
    statement = statement.order_by(Reservation.reservation_date, Reservation.reservation_time, Reservation.id)
    return paginate(db, statement, page, page_size)


# ========== Admin edit ==========


def update_reservation(
    db: Session, reservation: Reservation, payload: ReservationUpdate, now_utc: dt.datetime
) -> Reservation:
    if reservation.status not in EDITABLE_STATUSES:
        raise ConflictError("Only pending or confirmed reservations can be edited.")

    changes = get_changes(payload, nullable={"special_request"})
    if "email" in changes:
        changes["email"] = normalize_email(changes["email"])

    schedule_fields = {"reservation_date", "reservation_time", "guests"}
    if schedule_fields & changes.keys():
        rules = get_booking_rules(db)
        lock_day(db, changes.get("reservation_date", reservation.reservation_date))
        validate_booking(
            db,
            rules,
            day=changes.get("reservation_date", reservation.reservation_date),
            start_time=changes.get("reservation_time", reservation.reservation_time),
            guests=changes.get("guests", reservation.guests),
            now_utc=now_utc,
            exclude_reservation_id=reservation.id,
            is_customer=False,
        )

    apply_changes(reservation, changes)
    reservation.updated_at = now_utc
    db.commit()
    db.refresh(reservation)
    logger.info("Reservation %s edited by admin: %s", reservation.reference, ", ".join(sorted(changes)))
    return reservation


# ========== Status changes ==========


def change_status(
    db: Session, reservation: Reservation, new_status: ReservationStatus, now_utc: dt.datetime
) -> Reservation:
    current = reservation.status
    if new_status == current:
        raise ConflictError(f"The reservation is already {current.value.replace('_', ' ')}.")
    if new_status not in ALLOWED_TRANSITIONS.get(current, set()):
        raise ConflictError(
            f"A {current.value.replace('_', ' ')} reservation cannot be marked as "
            f"{new_status.value.replace('_', ' ')}."
        )

    rules = get_booking_rules(db)

    if new_status in {ReservationStatus.COMPLETED, ReservationStatus.NO_SHOW}:
        if starts_at(rules, reservation) > now_utc.astimezone(rules.timezone):
            raise ConflictError("This reservation has not started yet.")

    if new_status == ReservationStatus.CONFIRMED:
        lock_day(db, reservation.reservation_date)
        snapshot = load_day(db, reservation.reservation_date, rules, now_utc, reservation.id)
        start = rules_engine.minutes_of(reservation.reservation_time)
        seated = rules_engine.peak_guests(snapshot.occupancies, start, start + reservation.duration_minutes)
        if seated + reservation.guests > rules.capacity:
            raise ConflictError("There is no longer enough capacity to confirm this reservation.")

    reservation.status = new_status
    reservation.updated_at = now_utc
    db.commit()
    db.refresh(reservation)

    logger.info("Reservation %s status changed: %s -> %s", reservation.reference, current.value, new_status.value)
    notification_service.reservation_status_changed(reservation, current.value)
    return reservation


# ========== Customer cancellation ==========


def cancel_by_customer(db: Session, reference: str, email: str, now_utc: dt.datetime) -> Reservation:
    reservation = get_by_reference(db, reference)
    if normalize_email(reservation.email) != normalize_email(email):
        raise NotFoundError("Reservation not found.")
    if reservation.status not in EDITABLE_STATUSES:
        raise ConflictError("This reservation can no longer be cancelled.")

    rules = get_booking_rules(db)
    start = rules_engine.minutes_of(reservation.reservation_time)
    if not rules_engine.can_customer_cancel(
        rules, reservation.reservation_date, start, now_utc.astimezone(rules.timezone)
    ):
        hours = rules.cancellation_deadline_minutes / 60
        raise ConflictError(
            f"Reservations can only be cancelled online up to {hours:g} hours in advance. Please call us."
        )

    return change_status(db, reservation, ReservationStatus.CANCELLED, now_utc)
