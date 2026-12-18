"""initial schema

Revision ID: 0001
Revises:
Create Date: 2026-11-20
"""
from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0001"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def timestamps() -> list[sa.Column]:
    return [
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    ]


def upgrade() -> None:
    # ========== Admin users ==========
    op.create_table(
        "admin_users",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        *timestamps(),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_admin_users")),
        sa.UniqueConstraint("email", name=op.f("uq_admin_users_email")),
    )

    # ========== Menu ==========
    op.create_table(
        "menu_categories",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=100), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("display_order", sa.Integer(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        *timestamps(),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_menu_categories")),
        sa.UniqueConstraint("name", name=op.f("uq_menu_categories_name")),
    )

    op.create_table(
        "menu_items",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("category_id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("price", sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column("image_url", sa.String(length=500), nullable=True),
        sa.Column("is_available", sa.Boolean(), nullable=False),
        sa.Column("is_signature", sa.Boolean(), nullable=False),
        sa.Column("display_order", sa.Integer(), nullable=False),
        *timestamps(),
        sa.CheckConstraint("price > 0", name=op.f("ck_menu_items_price_positive")),
        sa.ForeignKeyConstraint(
            ["category_id"],
            ["menu_categories.id"],
            name=op.f("fk_menu_items_category_id_menu_categories"),
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_menu_items")),
    )
    op.create_index(op.f("ix_menu_items_category_id"), "menu_items", ["category_id"], unique=False)

    # ========== Reservations ==========
    op.create_table(
        "reservations",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("reference", sa.String(length=12), nullable=False),
        sa.Column("customer_name", sa.String(length=120), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("phone", sa.String(length=30), nullable=False),
        sa.Column("reservation_date", sa.Date(), nullable=False),
        sa.Column("reservation_time", sa.Time(), nullable=False),
        sa.Column("guests", sa.Integer(), nullable=False),
        sa.Column("special_request", sa.Text(), nullable=True),
        sa.Column(
            "status",
            sa.Enum(
                "pending",
                "confirmed",
                "cancelled",
                "completed",
                "no_show",
                name="reservation_status",
                native_enum=False,
                length=20,
            ),
            nullable=False,
        ),
        sa.Column("duration_minutes", sa.Integer(), nullable=False),
        *timestamps(),
        sa.CheckConstraint("guests > 0", name=op.f("ck_reservations_guests_positive")),
        sa.CheckConstraint("duration_minutes > 0", name=op.f("ck_reservations_duration_positive")),
        sa.CheckConstraint(
            "status IN ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')",
            name=op.f("ck_reservations_status_valid"),
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_reservations")),
        sa.UniqueConstraint("reference", name=op.f("uq_reservations_reference")),
    )
    op.create_index("ix_reservations_date_status", "reservations", ["reservation_date", "status"], unique=False)

    # ========== Contact messages ==========
    op.create_table(
        "contact_messages",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("is_read", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_contact_messages")),
    )
    op.create_index(op.f("ix_contact_messages_is_read"), "contact_messages", ["is_read"], unique=False)

    # ========== Reviews ==========
    op.create_table(
        "reviews",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("customer_name", sa.String(length=120), nullable=False),
        sa.Column("rating", sa.SmallInteger(), nullable=False),
        sa.Column("review_text", sa.Text(), nullable=False),
        sa.Column("avatar_url", sa.String(length=500), nullable=True),
        sa.Column("is_visible", sa.Boolean(), nullable=False),
        *timestamps(),
        sa.CheckConstraint("rating BETWEEN 1 AND 5", name=op.f("ck_reviews_rating_range")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_reviews")),
    )
    op.create_index(op.f("ix_reviews_is_visible"), "reviews", ["is_visible"], unique=False)

    # ========== Restaurant settings ==========
    op.create_table(
        "restaurant_settings",
        sa.Column("id", sa.Integer(), autoincrement=False, nullable=False),
        sa.Column("restaurant_name", sa.String(length=120), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("address", sa.String(length=255), nullable=False),
        sa.Column("phone", sa.String(length=30), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("opening_hours", sa.JSON(), nullable=False),
        sa.Column("timezone", sa.String(length=64), nullable=False),
        sa.Column("reservation_duration_minutes", sa.Integer(), nullable=False),
        sa.Column("slot_interval_minutes", sa.Integer(), nullable=False),
        sa.Column("last_seating_offset_minutes", sa.Integer(), nullable=False),
        sa.Column("minimum_guests", sa.Integer(), nullable=False),
        sa.Column("maximum_guests", sa.Integer(), nullable=False),
        sa.Column("maximum_guests_per_slot", sa.Integer(), nullable=False),
        sa.Column("minimum_advance_minutes", sa.Integer(), nullable=False),
        sa.Column("maximum_advance_days", sa.Integer(), nullable=False),
        sa.Column("cancellation_deadline_minutes", sa.Integer(), nullable=False),
        sa.Column("pending_hold_minutes", sa.Integer(), nullable=False),
        sa.Column("auto_confirm_max_guests", sa.Integer(), nullable=False),
        *timestamps(),
        sa.CheckConstraint("id = 1", name=op.f("ck_restaurant_settings_single_row")),
        sa.CheckConstraint(
            "minimum_guests >= 1 AND maximum_guests >= minimum_guests",
            name=op.f("ck_restaurant_settings_guest_range_valid"),
        ),
        sa.CheckConstraint(
            "maximum_guests_per_slot >= maximum_guests",
            name=op.f("ck_restaurant_settings_capacity_covers_party"),
        ),
        sa.CheckConstraint(
            "reservation_duration_minutes > 0 AND slot_interval_minutes > 0",
            name=op.f("ck_restaurant_settings_durations_positive"),
        ),
        sa.CheckConstraint(
            "minimum_advance_minutes >= 0 AND maximum_advance_days >= 1 "
            "AND cancellation_deadline_minutes >= 0 AND pending_hold_minutes >= 0 "
            "AND last_seating_offset_minutes >= 0 AND auto_confirm_max_guests >= 0",
            name=op.f("ck_restaurant_settings_limits_valid"),
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_restaurant_settings")),
    )

    # ========== Closed dates & reservation blocks ==========
    op.create_table(
        "closed_dates",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("reason", sa.String(length=255), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_closed_dates")),
        sa.UniqueConstraint("date", name=op.f("uq_closed_dates_date")),
    )

    op.create_table(
        "reservation_blocks",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("start_time", sa.Time(), nullable=False),
        sa.Column("end_time", sa.Time(), nullable=False),
        sa.Column("reason", sa.String(length=255), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("end_time > start_time", name=op.f("ck_reservation_blocks_time_range_valid")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_reservation_blocks")),
    )
    op.create_index(op.f("ix_reservation_blocks_date"), "reservation_blocks", ["date"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_reservation_blocks_date"), table_name="reservation_blocks")
    op.drop_table("reservation_blocks")
    op.drop_table("closed_dates")
    op.drop_table("restaurant_settings")
    op.drop_index(op.f("ix_reviews_is_visible"), table_name="reviews")
    op.drop_table("reviews")
    op.drop_index(op.f("ix_contact_messages_is_read"), table_name="contact_messages")
    op.drop_table("contact_messages")
    op.drop_index("ix_reservations_date_status", table_name="reservations")
    op.drop_table("reservations")
    op.drop_index(op.f("ix_menu_items_category_id"), table_name="menu_items")
    op.drop_table("menu_items")
    op.drop_table("menu_categories")
    op.drop_table("admin_users")
