import datetime as dt

from sqlalchemy import Date, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, CreatedAtMixin


class ClosedDate(CreatedAtMixin, Base):
    __tablename__ = "closed_dates"

    id: Mapped[int] = mapped_column(primary_key=True)
    date: Mapped[dt.date] = mapped_column(Date, unique=True, nullable=False)
    reason: Mapped[str | None] = mapped_column(String(255), nullable=True)
