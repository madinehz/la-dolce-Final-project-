import datetime as dt
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.core.dependencies import DbSession, Now, get_current_admin
from app.models import ReservationStatus
from app.schemas.common import Page
from app.schemas.reservation import (
    AvailabilityResponse,
    ReservationAdmin,
    ReservationCancelRequest,
    ReservationCreate,
    ReservationPublic,
    ReservationUpdate,
)
from app.services import availability_service, reservation_service

router = APIRouter(prefix="/reservations", tags=["Reservations"])
admin_router = APIRouter(
    prefix="/admin/reservations", tags=["Admin · Reservations"], dependencies=[Depends(get_current_admin)]
)


# ========== Public ==========


@router.get(
    "/availability",
    response_model=AvailabilityResponse,
    summary="Time slots for a date and party size",
    description="`available_slots` lists bookable times. `slots` also includes full ones with remaining seats.",
)
def read_availability(
    db: DbSession,
    now: Now,
    day: Annotated[dt.date, Query(alias="date", description="YYYY-MM-DD")],
    guests: Annotated[int, Query(ge=1, le=100)] = 2,
):
    return availability_service.get_availability(db, day, guests, now)


@router.post("", response_model=ReservationPublic, status_code=status.HTTP_201_CREATED, summary="Book a table")
def create_reservation(payload: ReservationCreate, db: DbSession, now: Now):
    return reservation_service.create_reservation(db, payload, now)


@router.get("/{reference}", response_model=ReservationPublic, summary="Look up a reservation by its reference")
def read_reservation(reference: str, db: DbSession):
    return reservation_service.get_by_reference(db, reference)


@router.post(
    "/{reference}/cancel",
    response_model=ReservationPublic,
    summary="Customer cancellation",
    description="Requires the email used for booking. Not allowed within the cancellation deadline.",
)
def cancel_reservation(reference: str, payload: ReservationCancelRequest, db: DbSession, now: Now):
    return reservation_service.cancel_by_customer(db, reference, payload.email, now)


# ========== Admin ==========


@admin_router.get("", response_model=Page[ReservationAdmin], summary="Search and filter reservations")
def admin_list_reservations(
    db: DbSession,
    day: Annotated[dt.date | None, Query(alias="date")] = None,
    date_from: dt.date | None = None,
    date_to: dt.date | None = None,
    status_filter: Annotated[ReservationStatus | None, Query(alias="status")] = None,
    search: Annotated[str | None, Query(max_length=100)] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
):
    items, total = reservation_service.list_reservations(
        db,
        day=day,
        date_from=date_from,
        date_to=date_to,
        status=status_filter,
        search=search,
        page=page,
        page_size=page_size,
    )
    return Page[ReservationAdmin](
        items=[ReservationAdmin.model_validate(item) for item in items], total=total, page=page, page_size=page_size
    )


@admin_router.get("/{reservation_id}", response_model=ReservationAdmin)
def admin_read_reservation(reservation_id: int, db: DbSession):
    return reservation_service.get_by_id(db, reservation_id)


@admin_router.patch("/{reservation_id}", response_model=ReservationAdmin, summary="Edit details, date, time or guests")
def admin_update_reservation(reservation_id: int, payload: ReservationUpdate, db: DbSession, now: Now):
    reservation = reservation_service.get_by_id(db, reservation_id)
    return reservation_service.update_reservation(db, reservation, payload, now)


def apply_status(reservation_id: int, new_status: ReservationStatus, db, now):
    reservation = reservation_service.get_by_id(db, reservation_id)
    return reservation_service.change_status(db, reservation, new_status, now)


@admin_router.post("/{reservation_id}/confirm", response_model=ReservationAdmin, summary="pending → confirmed")
def admin_confirm(reservation_id: int, db: DbSession, now: Now):
    return apply_status(reservation_id, ReservationStatus.CONFIRMED, db, now)


@admin_router.post("/{reservation_id}/cancel", response_model=ReservationAdmin, summary="pending/confirmed → cancelled")
def admin_cancel(reservation_id: int, db: DbSession, now: Now):
    return apply_status(reservation_id, ReservationStatus.CANCELLED, db, now)


@admin_router.post("/{reservation_id}/complete", response_model=ReservationAdmin, summary="confirmed → completed")
def admin_complete(reservation_id: int, db: DbSession, now: Now):
    return apply_status(reservation_id, ReservationStatus.COMPLETED, db, now)


@admin_router.post("/{reservation_id}/no-show", response_model=ReservationAdmin, summary="confirmed → no show")
def admin_no_show(reservation_id: int, db: DbSession, now: Now):
    return apply_status(reservation_id, ReservationStatus.NO_SHOW, db, now)
