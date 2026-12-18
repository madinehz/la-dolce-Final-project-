"""Pure reservation rules: opening hours, time slots, overlaps and capacity.

Nothing in this module touches the database, so every rule can be unit-tested
with plain values. availability_service and reservation_service feed it data.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

WEEKDAYS = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")
MINUTES_PER_DAY = 24 * 60


# ========== Clock helpers ==========


def parse_clock(value: str) -> int:
    """'19:30' -> 1170 minutes. '24:00' is allowed as a closing time."""
    hours_text, minutes_text = value.split(":")
    hours, minutes = int(hours_text), int(minutes_text)
    total = hours * 60 + minutes
    if not 0 <= minutes < 60 or not 0 <= total <= MINUTES_PER_DAY:
        raise ValueError(f"Invalid time: {value}")
    return total


def minutes_of(value: time) -> int:
    return value.hour * 60 + value.minute


def format_minutes(total: int) -> str:
    return f"{(total // 60) % 24:02d}:{total % 60:02d}"


def to_time(total: int) -> time:
    return time((total // 60) % 24, total % 60)


# ========== Rules snapshot ==========


@dataclass(frozen=True)
class OpeningWindow:
    open: int
    close: int


@dataclass(frozen=True)
class BookingRules:
    opening_hours: dict[int, OpeningWindow | None]
    slot_interval_minutes: int
    duration_minutes: int
    last_seating_offset_minutes: int
    min_guests: int
    max_guests: int
    capacity: int
    min_advance_minutes: int
    max_advance_days: int
    pending_hold_minutes: int
    cancellation_deadline_minutes: int
    timezone: ZoneInfo

    def window_for(self, day: date) -> OpeningWindow | None:
        return self.opening_hours.get(day.weekday())


def build_opening_hours(entries: list[dict]) -> dict[int, OpeningWindow | None]:
    hours: dict[int, OpeningWindow | None] = {index: None for index in range(7)}
    for entry in entries:
        if entry.get("is_closed") or not entry.get("open") or not entry.get("close"):
            continue
        hours[WEEKDAYS.index(entry["day"])] = OpeningWindow(parse_clock(entry["open"]), parse_clock(entry["close"]))
    return hours


# ========== Time slots ==========


def generate_slots(rules: BookingRules, day: date) -> list[int]:
    window = rules.window_for(day)
    if window is None:
        return []
    last_seating = window.close - rules.last_seating_offset_minutes
    return list(range(window.open, last_seating + 1, rules.slot_interval_minutes))


def slot_start(rules: BookingRules, day: date, minutes: int) -> datetime:
    return datetime.combine(day, time(), tzinfo=rules.timezone) + timedelta(minutes=minutes)


# ========== Overlaps & capacity ==========


@dataclass(frozen=True)
class Occupancy:
    start: int
    end: int
    guests: int


def intervals_overlap(a_start: int, a_end: int, b_start: int, b_end: int) -> bool:
    return a_start < b_end and b_start < a_end


def peak_guests(occupancies: list[Occupancy], start: int, end: int) -> int:
    """Highest number of guests seated at any moment between start and end.

    The peak can only change when a reservation begins, so it is enough to check
    the new reservation's start and every overlapping reservation's start.
    """
    overlapping = [item for item in occupancies if intervals_overlap(item.start, item.end, start, end)]
    checkpoints = {start} | {item.start for item in overlapping if start < item.start < end}
    return max(
        (sum(item.guests for item in overlapping if item.start <= point < item.end) for point in checkpoints),
        default=0,
    )


def remaining_seats(rules: BookingRules, occupancies: list[Occupancy], start: int) -> int:
    return max(0, rules.capacity - peak_guests(occupancies, start, start + rules.duration_minutes))


def overlaps_any(blocks: list[tuple[int, int]], start: int, end: int) -> bool:
    return any(intervals_overlap(block_start, block_end, start, end) for block_start, block_end in blocks)


# ========== Date & time checks ==========


@dataclass(frozen=True)
class RuleViolation:
    message: str
    is_conflict: bool  # True -> 409 (unavailable), False -> 400 (invalid choice)


def check_date(
    rules: BookingRules,
    day: date,
    today: date,
    *,
    is_closed_date: bool,
    enforce_booking_window: bool = True,
) -> RuleViolation | None:
    if day < today:
        return RuleViolation("Please choose a date in the future.", is_conflict=False)
    if enforce_booking_window and day > today + timedelta(days=rules.max_advance_days):
        return RuleViolation(
            f"Reservations can be made up to {rules.max_advance_days} days in advance.", is_conflict=False
        )
    if is_closed_date:
        return RuleViolation("We are closed on this date. Please choose another day.", is_conflict=True)
    if rules.window_for(day) is None:
        return RuleViolation("We are closed on this day of the week.", is_conflict=True)
    return None


def check_time(
    rules: BookingRules,
    day: date,
    start: int,
    now_local: datetime,
    *,
    enforce_min_advance: bool = True,
) -> RuleViolation | None:
    window = rules.window_for(day)
    if window is None:
        return RuleViolation("We are closed on this day of the week.", is_conflict=True)

    last_seating = window.close - rules.last_seating_offset_minutes
    if not window.open <= start <= last_seating:
        return RuleViolation(
            "The selected time is outside our opening hours. "
            f"Please choose a time between {format_minutes(window.open)} and {format_minutes(last_seating)}.",
            is_conflict=False,
        )
    if (start - window.open) % rules.slot_interval_minutes:
        return RuleViolation("Please choose one of the available time slots.", is_conflict=False)

    starts_at = slot_start(rules, day, start)
    if starts_at <= now_local:
        return RuleViolation("This time has already passed. Please choose a later time.", is_conflict=False)
    if enforce_min_advance and starts_at < now_local + timedelta(minutes=rules.min_advance_minutes):
        return RuleViolation(
            f"Reservations must be made at least {rules.min_advance_minutes} minutes in advance.",
            is_conflict=False,
        )
    return None


def can_customer_cancel(rules: BookingRules, day: date, start: int, now_local: datetime) -> bool:
    deadline = slot_start(rules, day, start) - timedelta(minutes=rules.cancellation_deadline_minutes)
    return now_local <= deadline
