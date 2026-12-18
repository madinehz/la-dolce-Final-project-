import datetime as dt

from sqlalchemy import CheckConstraint, Date, String, Time
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, CreatedAtMixin


class ReservationBlock(CreatedAtMixin, Base):
    __tablename__ = "reservation_blocks"
    __table_args__ = (CheckConstraint("end_time > start_time", name="time_range_valid"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    date: Mapped[dt.date] = mapped_column(Date, index=True, nullable=False)
    start_time: Mapped[dt.time] = mapped_column(Time, nullable=False)
    end_time: Mapped[dt.time] = mapped_column(Time, nullable=False)
    reason: Mapped[str | None] = mapped_column(String(255), nullable=True)
