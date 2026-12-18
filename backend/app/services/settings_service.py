from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import get_settings as get_app_settings
from app.core.exceptions import BadRequestError
from app.core.logging import get_logger
from app.models import RestaurantSettings
from app.schemas.settings import SettingsUpdate
from app.services.booking_rules import BookingRules, build_opening_hours
from app.utils.updates import apply_changes, get_changes

logger = get_logger("settings")

SETTINGS_ID = 1

DEFAULT_OPENING_HOURS = [
    {"day": "monday", "open": "12:00", "close": "22:00", "is_closed": False},
    {"day": "tuesday", "open": "12:00", "close": "22:00", "is_closed": False},
    {"day": "wednesday", "open": "12:00", "close": "22:00", "is_closed": False},
    {"day": "thursday", "open": "12:00", "close": "22:00", "is_closed": False},
    {"day": "friday", "open": "12:00", "close": "24:00", "is_closed": False},
    {"day": "saturday", "open": "12:00", "close": "24:00", "is_closed": False},
    {"day": "sunday", "open": "12:00", "close": "22:00", "is_closed": False},
]


def default_settings() -> RestaurantSettings:
    return RestaurantSettings(
        id=SETTINGS_ID,
        restaurant_name="La Dolce",
        description="Modern Italian kitchen in the heart of Istanbul. Good Food. Good Mood.",
        address="123 Gourmet St., Istanbul",
        phone="+90 212 123 4567",
        email="hello@ladolce.com",
        opening_hours=DEFAULT_OPENING_HOURS,
        timezone=get_app_settings().timezone,
        reservation_duration_minutes=120,
        slot_interval_minutes=30,
        last_seating_offset_minutes=90,
        minimum_guests=1,
        maximum_guests=10,
        maximum_guests_per_slot=40,
        minimum_advance_minutes=60,
        maximum_advance_days=60,
        cancellation_deadline_minutes=24 * 60,
        pending_hold_minutes=60,
        auto_confirm_max_guests=6,
    )


# ========== Read ==========


def get_settings(db: Session) -> RestaurantSettings:
    """The settings row is created with sensible defaults the first time it is needed."""
    settings = db.get(RestaurantSettings, SETTINGS_ID)
    if settings is not None:
        return settings

    try:
        db.add(default_settings())
        db.commit()
    except IntegrityError:
        db.rollback()
    return db.get(RestaurantSettings, SETTINGS_ID)


def get_booking_rules(db: Session) -> BookingRules:
    return to_booking_rules(get_settings(db))


def to_booking_rules(settings: RestaurantSettings) -> BookingRules:
    return BookingRules(
        opening_hours=build_opening_hours(settings.opening_hours),
        slot_interval_minutes=settings.slot_interval_minutes,
        duration_minutes=settings.reservation_duration_minutes,
        last_seating_offset_minutes=settings.last_seating_offset_minutes,
        min_guests=settings.minimum_guests,
        max_guests=settings.maximum_guests,
        capacity=settings.maximum_guests_per_slot,
        min_advance_minutes=settings.minimum_advance_minutes,
        max_advance_days=settings.maximum_advance_days,
        pending_hold_minutes=settings.pending_hold_minutes,
        cancellation_deadline_minutes=settings.cancellation_deadline_minutes,
        timezone=ZoneInfo(settings.timezone),
    )


# ========== Update ==========


def update_settings(db: Session, payload: SettingsUpdate) -> RestaurantSettings:
    settings = get_settings(db)
    changes = get_changes(payload, nullable={"description"})

    merged = {field: changes.get(field, getattr(settings, field)) for field in SettingsUpdate.model_fields}
    if merged["minimum_guests"] > merged["maximum_guests"]:
        raise BadRequestError("Minimum guests cannot be greater than maximum guests.")
    if merged["maximum_guests"] > merged["maximum_guests_per_slot"]:
        raise BadRequestError("Capacity per time slot must be at least the maximum party size.")

    if "timezone" in changes:
        try:
            ZoneInfo(changes["timezone"])
        except (ZoneInfoNotFoundError, ValueError):
            raise BadRequestError(f"Unknown timezone: {changes['timezone']}") from None

    apply_changes(settings, changes)
    db.commit()
    db.refresh(settings)
    logger.info("Restaurant settings updated: %s", ", ".join(sorted(changes)) or "no changes")
    return settings
