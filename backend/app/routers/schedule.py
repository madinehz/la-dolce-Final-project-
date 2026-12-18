import datetime as dt

from fastapi import APIRouter, Depends, Response, status

from app.core.dependencies import DbSession, get_current_admin
from app.schemas.schedule import ClosedDateCreate, ClosedDateRead, ReservationBlockCreate, ReservationBlockRead
from app.services import schedule_service

admin_router = APIRouter(prefix="/admin", tags=["Admin · Schedule"], dependencies=[Depends(get_current_admin)])


# ========== Closed dates ==========


@admin_router.get("/closed-dates", response_model=list[ClosedDateRead])
def list_closed_dates(db: DbSession, date_from: dt.date | None = None):
    return schedule_service.list_closed_dates(db, date_from)


@admin_router.post("/closed-dates", response_model=ClosedDateRead, status_code=status.HTTP_201_CREATED)
def create_closed_date(payload: ClosedDateCreate, db: DbSession):
    return schedule_service.create_closed_date(db, payload)


@admin_router.delete("/closed-dates/{closed_date_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_closed_date(closed_date_id: int, db: DbSession):
    schedule_service.delete_closed_date(db, closed_date_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ========== Reservation blocks ==========


@admin_router.get("/reservation-blocks", response_model=list[ReservationBlockRead])
def list_blocks(db: DbSession, date_from: dt.date | None = None):
    return schedule_service.list_blocks(db, date_from)


@admin_router.post("/reservation-blocks", response_model=ReservationBlockRead, status_code=status.HTTP_201_CREATED)
def create_block(payload: ReservationBlockCreate, db: DbSession):
    return schedule_service.create_block(db, payload)


@admin_router.delete("/reservation-blocks/{block_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_block(block_id: int, db: DbSession):
    schedule_service.delete_block(db, block_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
