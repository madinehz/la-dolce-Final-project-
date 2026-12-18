from sqlalchemy import JSON, CheckConstraint, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin


class RestaurantSettings(TimestampMixin, Base):
    """Single-row table (id is always 1) holding everything the admin can configure."""

    __tablename__ = "restaurant_settings"
    __table_args__ = (
        CheckConstraint("id = 1", name="single_row"),
        CheckConstraint("minimum_guests >= 1 AND maximum_guests >= minimum_guests", name="guest_range_valid"),
        CheckConstraint("maximum_guests_per_slot >= maximum_guests", name="capacity_covers_party"),
        CheckConstraint(
            "reservation_duration_minutes > 0 AND slot_interval_minutes > 0", name="durations_positive"
        ),
        CheckConstraint(
            "minimum_advance_minutes >= 0 AND maximum_advance_days >= 1 "
            "AND cancellation_deadline_minutes >= 0 AND pending_hold_minutes >= 0 "
            "AND last_seating_offset_minutes >= 0 AND auto_confirm_max_guests >= 0",
            name="limits_valid",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=False, default=1)

    # ---------- Public information ----------
    restaurant_name: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    address: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str] = mapped_column(String(30), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    opening_hours: Mapped[list[dict]] = mapped_column(JSON, nullable=False)
    timezone: Mapped[str] = mapped_column(String(64), nullable=False)

    # ---------- Reservation rules ----------
    reservation_duration_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    slot_interval_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    last_seating_offset_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    minimum_guests: Mapped[int] = mapped_column(Integer, nullable=False)
    maximum_guests: Mapped[int] = mapped_column(Integer, nullable=False)
    maximum_guests_per_slot: Mapped[int] = mapped_column(Integer, nullable=False)
    minimum_advance_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    maximum_advance_days: Mapped[int] = mapped_column(Integer, nullable=False)
    cancellation_deadline_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    pending_hold_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    auto_confirm_max_guests: Mapped[int] = mapped_column(Integer, nullable=False)
