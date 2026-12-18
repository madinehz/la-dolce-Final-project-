"""Unit tests for the pure reservation engine (no database, no web server)."""

import datetime as dt
from zoneinfo import ZoneInfo

import pytest

from app.services.booking_rules import (
    BookingRules,
    Occupancy,
    build_opening_hours,
    can_customer_cancel,
    check_date,
    check_time,
    format_minutes,
    generate_slots,
    intervals_overlap,
    parse_clock,
    peak_guests,
    remaining_seats,
)

ISTANBUL = ZoneInfo("Europe/Istanbul")
TUESDAY = dt.date(2030, 1, 8)
FRIDAY = dt.date(2030, 1, 11)
NOW = dt.datetime(2030, 1, 7, 10, 0, tzinfo=ISTANBUL)

WEEK = [{"day": day, "open": "12:00", "close": "22:00"} for day in ("monday", "tuesday", "wednesday", "thursday")]
WEEK += [{"day": day, "open": "12:00", "close": "24:00"} for day in ("friday", "saturday")]
WEEK += [{"day": "sunday", "is_closed": True}]


def make_rules(**overrides) -> BookingRules:
    values = dict(
        opening_hours=build_opening_hours(WEEK),
        slot_interval_minutes=30,
        duration_minutes=120,
        last_seating_offset_minutes=90,
        min_guests=1,
        max_guests=10,
        capacity=30,
        min_advance_minutes=60,
        max_advance_days=60,
        pending_hold_minutes=60,
        cancellation_deadline_minutes=24 * 60,
        timezone=ISTANBUL,
    )
    values.update(overrides)
    return BookingRules(**values)


# ========== Clock helpers ==========


def test_parse_and_format_clock():
    assert parse_clock("19:30") == 1170
    assert parse_clock("24:00") == 1440
    assert format_minutes(1170) == "19:30"
    with pytest.raises(ValueError):
        parse_clock("25:00")


# ========== Slots ==========


def test_slots_respect_opening_hours_and_last_seating():
    slots = generate_slots(make_rules(), TUESDAY)
    assert format_minutes(slots[0]) == "12:00"
    assert format_minutes(slots[-1]) == "20:30"
    assert len(slots) == 18


def test_friday_closes_at_midnight():
    assert format_minutes(generate_slots(make_rules(), FRIDAY)[-1]) == "22:30"


def test_closed_weekday_has_no_slots():
    assert generate_slots(make_rules(), dt.date(2030, 1, 13)) == []


# ========== Overlap & capacity ==========


def test_overlap_detection():
    assert intervals_overlap(19 * 60, 21 * 60, 20 * 60, 22 * 60)
    assert not intervals_overlap(17 * 60, 19 * 60, 19 * 60, 21 * 60)


def test_peak_counts_guests_present_at_the_same_time():
    a = Occupancy(19 * 60, 21 * 60, 10)
    b = Occupancy(20 * 60, 22 * 60, 8)

    assert peak_guests([a, b], 19 * 60 + 30, 21 * 60 + 30) == 18
    assert peak_guests([a, b], 21 * 60, 23 * 60) == 8
    assert peak_guests([a, b], 17 * 60, 19 * 60) == 0


def test_requirement_capacity_example():
    rules = make_rules(capacity=30)
    existing = [Occupancy(19 * 60, 21 * 60, 10)]
    assert remaining_seats(rules, existing, 19 * 60) == 20


# ========== Date & time checks ==========


def test_date_checks():
    rules = make_rules()
    today = NOW.date()

    assert check_date(rules, today - dt.timedelta(days=1), today, is_closed_date=False).is_conflict is False
    assert check_date(rules, today + dt.timedelta(days=61), today, is_closed_date=False) is not None
    assert check_date(rules, TUESDAY, today, is_closed_date=True).is_conflict is True
    assert check_date(rules, TUESDAY, today, is_closed_date=False) is None


def test_time_checks():
    rules = make_rules()

    assert check_time(rules, TUESDAY, parse_clock("19:00"), NOW) is None
    assert check_time(rules, TUESDAY, parse_clock("21:00"), NOW) is not None
    assert check_time(rules, TUESDAY, parse_clock("19:15"), NOW) is not None
    assert check_time(rules, NOW.date(), parse_clock("10:30"), NOW) is not None


def test_customer_cancellation_deadline():
    rules = make_rules(cancellation_deadline_minutes=120)

    assert can_customer_cancel(rules, NOW.date(), parse_clock("13:00"), NOW)
    assert not can_customer_cancel(rules, NOW.date(), parse_clock("11:30"), NOW)
