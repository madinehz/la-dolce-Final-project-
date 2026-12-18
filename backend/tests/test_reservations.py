import datetime as dt

from app.models import ClosedDate, ReservationBlock, ReservationStatus
from tests.conftest import FIXED_NOW, FRIDAY, TODAY, TUESDAY, reservation_payload


def book(client, **overrides):
    return client.post("/api/reservations", json=reservation_payload(**overrides))


# ========== Valid reservations ==========


def test_valid_reservation_is_confirmed(client):
    response = book(client)

    assert response.status_code == 201, response.text
    body = response.json()
    assert body["reference"].startswith("LD-")
    assert body["status"] == "confirmed"
    assert body["reservation_time"] == "19:00"
    assert body["duration_minutes"] == 120
    assert "email" not in body and "phone" not in body


def test_large_group_waits_for_confirmation(client):
    response = book(client, guests=8)

    assert response.status_code == 201
    assert response.json()["status"] == "pending"


def test_reservation_can_be_looked_up_by_reference(client):
    reference = book(client).json()["reference"]

    response = client.get(f"/api/reservations/{reference}")
    assert response.status_code == 200
    assert response.json()["customer_name"] == "Amin Mohammadi"
    assert client.get("/api/reservations/LD-NOTREAL1").status_code == 404


# ========== Rule 1: required information ==========


def test_missing_required_fields_are_rejected(client):
    payload = reservation_payload()
    del payload["email"]
    del payload["phone"]

    response = client.post("/api/reservations", json=payload)
    assert response.status_code == 422
    fields = {error["field"] for error in response.json()["errors"]}
    assert {"email", "phone"} <= fields


def test_special_request_is_optional(client):
    payload = reservation_payload()
    del payload["special_request"]
    assert client.post("/api/reservations", json=payload).status_code == 201


def test_invalid_email_is_rejected(client):
    assert book(client, email="amin-at-example").status_code == 422


def test_invalid_phone_is_rejected(client):
    assert book(client, phone="call me").status_code == 422


# ========== Rule 2: guest limits ==========


def test_guest_count_must_be_within_limits(client):
    assert book(client, guests=0).status_code == 422
    response = book(client, guests=11)
    assert response.status_code == 400
    assert "between 1 and 10" in response.json()["detail"]


# ========== Rules 3, 4, 5: opening hours, past, booking window ==========


def test_past_date_is_rejected(client):
    assert book(client, reservation_date="2030-01-06").status_code == 400


def test_past_time_today_is_rejected(client):
    assert book(client, reservation_date=TODAY.isoformat(), reservation_time="09:00").status_code == 400


def test_minimum_advance_notice_is_enforced(client, set_settings):
    set_settings(minimum_advance_minutes=180)

    assert book(client, reservation_date=TODAY.isoformat(), reservation_time="12:30").status_code == 400
    assert book(client, reservation_date=TODAY.isoformat(), reservation_time="13:00").status_code == 201


def test_maximum_advance_days_is_enforced(client):
    too_far = TODAY + dt.timedelta(days=61)
    assert book(client, reservation_date=too_far.isoformat()).status_code == 400


def test_outside_opening_hours_is_rejected(client):
    for time in ("11:00", "21:00", "23:30"):
        response = book(client, reservation_time=time)
        assert response.status_code == 400, time
        assert "opening hours" in response.json()["detail"]


def test_late_friday_slot_is_allowed(client):
    assert book(client, reservation_date=FRIDAY.isoformat(), reservation_time="22:30").status_code == 201


def test_time_must_match_a_slot(client):
    assert book(client, reservation_time="19:15").status_code == 400


# ========== Rule 6: closed dates ==========


def test_closed_date_is_rejected(client, db):
    db.add(ClosedDate(date=TUESDAY, reason="Private event"))
    db.commit()

    response = book(client)
    assert response.status_code == 409
    assert "closed" in response.json()["detail"].lower()


# ========== Rule 7: reservation blocks ==========


def test_blocked_time_is_rejected(client, db):
    db.add(ReservationBlock(date=TUESDAY, start_time=dt.time(19, 0), end_time=dt.time(21, 0), reason="Event"))
    db.commit()

    assert book(client, reservation_time="18:00").status_code == 409
    assert book(client, reservation_time="20:00").status_code == 409
    assert book(client, reservation_time="17:00").status_code == 201


# ========== Rules 8 + capacity + overlap ==========


def test_capacity_example_from_requirements(client, set_settings, make_reservation):
    set_settings(maximum_guests_per_slot=30)
    make_reservation(time="19:00", guests=10)

    assert book(client, guests=8).status_code == 201


def test_capacity_exceeded_is_rejected(client, set_settings, make_reservation):
    set_settings(maximum_guests_per_slot=30)
    make_reservation(time="19:00", guests=10)
    make_reservation(time="19:30", guests=12)

    response = book(client, guests=10, reservation_time="19:30")
    assert response.status_code == 409
    assert "not available" in response.json()["detail"]


def test_overlapping_reservations_share_capacity(client, set_settings, make_reservation):
    set_settings(maximum_guests_per_slot=25)
    make_reservation(time="19:00", guests=10)
    make_reservation(time="20:00", guests=10)

    assert book(client, reservation_time="20:30", guests=6).status_code == 409
    assert book(client, reservation_time="20:30", guests=5).status_code == 201


def test_non_overlapping_reservations_do_not_share_capacity(client, set_settings, make_reservation):
    set_settings(maximum_guests_per_slot=10)
    make_reservation(time="19:00", guests=10)

    assert book(client, reservation_time="17:00", guests=10).status_code == 201
    assert book(client, reservation_time="18:00", guests=1).status_code == 409


def test_cancelled_reservations_free_capacity(client, set_settings, make_reservation):
    set_settings(maximum_guests_per_slot=10)
    make_reservation(time="19:00", guests=10, status=ReservationStatus.CANCELLED)

    assert book(client, guests=10).status_code == 201


def test_recent_pending_reservation_holds_capacity(client, set_settings, make_reservation):
    set_settings(maximum_guests_per_slot=10)
    make_reservation(guests=10, status=ReservationStatus.PENDING, created_at=FIXED_NOW - dt.timedelta(minutes=10))

    assert book(client, guests=2).status_code == 409


def test_expired_pending_reservation_releases_capacity(client, set_settings, make_reservation):
    set_settings(maximum_guests_per_slot=10)
    make_reservation(guests=10, status=ReservationStatus.PENDING, created_at=FIXED_NOW - dt.timedelta(hours=2))

    assert book(client, guests=2).status_code == 201


# ========== Duplicate protection ==========


def test_duplicate_submission_is_rejected(client):
    assert book(client).status_code == 201

    response = book(client, email="AMIN@example.com", phone="+90 (532) 123-4567")
    assert response.status_code == 409
    assert "already received" in response.json()["detail"]


def test_same_details_later_are_not_a_duplicate(client, make_reservation):
    make_reservation(
        email="amin@example.com", phone="+90 532 123 4567", created_at=FIXED_NOW - dt.timedelta(minutes=30)
    )
    assert book(client).status_code == 201


# ========== Availability endpoint ==========


def test_availability_lists_slots(client):
    response = client.get("/api/reservations/availability", params={"date": TUESDAY.isoformat(), "guests": 2})

    assert response.status_code == 200
    body = response.json()
    assert body["available_slots"][0] == "12:00"
    assert body["available_slots"][-1] == "20:30"
    assert len(body["slots"]) == 18


def test_availability_reflects_capacity(client, set_settings, make_reservation):
    set_settings(maximum_guests_per_slot=10)
    make_reservation(time="19:00", guests=8)

    body = client.get("/api/reservations/availability", params={"date": TUESDAY.isoformat(), "guests": 4}).json()
    slots = {slot["time"]: slot for slot in body["slots"]}

    assert slots["19:00"]["remaining_seats"] == 2
    assert slots["19:00"]["is_available"] is False
    assert "18:00" not in body["available_slots"]
    assert "17:00" in body["available_slots"]


def test_availability_explains_closed_date(client, db):
    db.add(ClosedDate(date=TUESDAY, reason="Holiday"))
    db.commit()

    body = client.get("/api/reservations/availability", params={"date": TUESDAY.isoformat()}).json()
    assert body["available_slots"] == []
    assert "closed" in body["reason"].lower()


def test_availability_hides_past_slots_today(client, set_settings):
    set_settings(minimum_advance_minutes=180)
    body = client.get("/api/reservations/availability", params={"date": TODAY.isoformat()}).json()
    assert body["available_slots"][0] == "13:00"


# ========== Status transitions ==========


def test_valid_status_transitions(client, auth_headers, make_reservation):
    pending = make_reservation(status=ReservationStatus.PENDING)
    response = client.post(f"/api/admin/reservations/{pending.id}/confirm", headers=auth_headers)
    assert response.status_code == 200
    assert response.json()["status"] == "confirmed"

    response = client.post(f"/api/admin/reservations/{pending.id}/cancel", headers=auth_headers)
    assert response.json()["status"] == "cancelled"


def test_invalid_status_transitions_are_rejected(client, auth_headers, make_reservation):
    cancelled = make_reservation(status=ReservationStatus.CANCELLED)
    assert client.post(f"/api/admin/reservations/{cancelled.id}/complete", headers=auth_headers).status_code == 409

    pending = make_reservation(status=ReservationStatus.PENDING, time="12:00")
    assert client.post(f"/api/admin/reservations/{pending.id}/no-show", headers=auth_headers).status_code == 409


def test_cannot_complete_a_future_reservation(client, auth_headers, make_reservation):
    upcoming = make_reservation()
    assert client.post(f"/api/admin/reservations/{upcoming.id}/complete", headers=auth_headers).status_code == 409


def test_past_reservation_can_be_completed_or_marked_no_show(client, auth_headers, make_reservation):
    yesterday = TODAY - dt.timedelta(days=1)
    done = make_reservation(day=yesterday, time="19:00")
    missed = make_reservation(day=yesterday, time="20:00")

    assert client.post(f"/api/admin/reservations/{done.id}/complete", headers=auth_headers).json()["status"] == (
        "completed"
    )
    assert client.post(f"/api/admin/reservations/{missed.id}/no-show", headers=auth_headers).json()["status"] == (
        "no_show"
    )


# ========== Customer cancellation ==========


def test_customer_can_cancel_before_deadline(client):
    reference = book(client).json()["reference"]

    response = client.post(f"/api/reservations/{reference}/cancel", json={"email": "amin@example.com"})
    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"


def test_customer_cannot_cancel_within_deadline(client, set_settings):
    set_settings(cancellation_deadline_minutes=24 * 60)
    reference = book(client, reservation_date=TODAY.isoformat(), reservation_time="19:00").json()["reference"]

    response = client.post(f"/api/reservations/{reference}/cancel", json={"email": "amin@example.com"})
    assert response.status_code == 409


def test_cancel_requires_matching_email(client):
    reference = book(client).json()["reference"]
    response = client.post(f"/api/reservations/{reference}/cancel", json={"email": "someone@else.com"})
    assert response.status_code == 404


# ========== Admin listing & editing ==========


def test_admin_can_filter_reservations(client, auth_headers, make_reservation):
    make_reservation(time="12:00")
    make_reservation(time="13:00", status=ReservationStatus.PENDING)
    make_reservation(day=FRIDAY, time="19:00")

    response = client.get(
        "/api/admin/reservations", params={"date": TUESDAY.isoformat(), "status": "pending"}, headers=auth_headers
    )
    body = response.json()
    assert body["total"] == 1
    assert body["items"][0]["email"] == "existing@example.com"


def test_admin_edit_rechecks_capacity(client, auth_headers, set_settings, make_reservation):
    set_settings(maximum_guests_per_slot=10)
    make_reservation(time="19:00", guests=6)
    own = make_reservation(time="19:00", guests=2)

    too_many = client.patch(f"/api/admin/reservations/{own.id}", json={"guests": 5}, headers=auth_headers)
    assert too_many.status_code == 409

    fits = client.patch(f"/api/admin/reservations/{own.id}", json={"guests": 4}, headers=auth_headers)
    assert fits.status_code == 200
    assert fits.json()["guests"] == 4


def test_dashboard_summary(client, auth_headers, make_reservation):
    make_reservation(day=TODAY, time="19:00", guests=4)
    make_reservation(day=TUESDAY, time="19:00", guests=2, status=ReservationStatus.PENDING)

    body = client.get("/api/admin/dashboard", headers=auth_headers).json()
    assert body["today_reservations"] == 1
    assert body["today_guests"] == 4
    assert body["pending_reservations"] == 1
    assert len(body["next_7_days"]) == 7
