import datetime as dt

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.core.logging import get_logger
from app.models import ClosedDate, ReservationBlock
from app.schemas.schedule import ClosedDateCreate, ReservationBlockCreate

logger = get_logger("schedule")


# ========== Closed dates ==========


def list_closed_dates(db: Session, date_from: dt.date | None = None) -> list[ClosedDate]:
    statement = select(ClosedDate).order_by(ClosedDate.date)
    if date_from:
        statement = statement.where(ClosedDate.date >= date_from)
    return list(db.scalars(statement))


def create_closed_date(db: Session, payload: ClosedDateCreate) -> ClosedDate:
    if db.scalar(select(ClosedDate.id).where(ClosedDate.date == payload.date)) is not None:
        raise ConflictError("This date is already marked as closed.")
    closed_date = ClosedDate(date=payload.date, reason=payload.reason)
    db.add(closed_date)
    db.commit()
    db.refresh(closed_date)
    logger.info("Closed date added: %s (%s)", closed_date.date, closed_date.reason or "no reason")
    return closed_date


def delete_closed_date(db: Session, closed_date_id: int) -> None:
    closed_date = db.get(ClosedDate, closed_date_id)
    if closed_date is None:
        raise NotFoundError("Closed date not found.")
    db.delete(closed_date)
    db.commit()


# ========== Reservation blocks ==========


def list_blocks(db: Session, date_from: dt.date | None = None) -> list[ReservationBlock]:
    statement = select(ReservationBlock).order_by(ReservationBlock.date, ReservationBlock.start_time)
    if date_from:
        statement = statement.where(ReservationBlock.date >= date_from)
    return list(db.scalars(statement))


def create_block(db: Session, payload: ReservationBlockCreate) -> ReservationBlock:
    block = ReservationBlock(**payload.model_dump())
    db.add(block)
    db.commit()
    db.refresh(block)
    logger.info("Reservation block added: %s %s-%s", block.date, block.start_time, block.end_time)
    return block


def delete_block(db: Session, block_id: int) -> None:
    block = db.get(ReservationBlock, block_id)
    if block is None:
        raise NotFoundError("Reservation block not found.")
    db.delete(block)
    db.commit()
