"""Fill a development database with sample data.

Run with:  python -m app.seed

Safe to run many times: anything that already exists is left untouched.
"""

import datetime as dt
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.logging import configure_logging, get_logger
from app.db.database import SessionLocal
from app.models import AdminUser, ClosedDate, MenuCategory, MenuItem, Review
from app.seed_data import CLOSED_DATES, MENU, REVIEWS
from app.services import auth_service, settings_service
from app.utils.text import normalize_email

logger = get_logger("seed")


# ========== Admin ==========


def seed_admin(db: Session) -> None:
    config = get_settings()
    if not config.admin_email or not config.admin_password or config.admin_password == "CHANGE_ME":
        logger.warning("ADMIN_EMAIL / ADMIN_PASSWORD not set in .env — skipping the admin user.")
        return

    exists = db.scalar(select(AdminUser.id).where(AdminUser.email == normalize_email(config.admin_email)))
    if exists:
        logger.info("Admin %s already exists", config.admin_email)
        return

    auth_service.create_admin(db, name=config.admin_name, email=config.admin_email, password=config.admin_password)
    logger.info("Admin %s created", config.admin_email)


# ========== Menu ==========


def seed_menu(db: Session) -> None:
    created_items = 0
    for category_order, category_data in enumerate(MENU):
        category = db.scalar(select(MenuCategory).where(MenuCategory.name == category_data["name"]))
        if category is None:
            category = MenuCategory(
                name=category_data["name"],
                description=category_data["description"],
                display_order=category_order,
                is_active=True,
            )
            db.add(category)
            db.flush()

        for item_order, item_data in enumerate(category_data["items"]):
            exists = db.scalar(
                select(MenuItem.id).where(MenuItem.category_id == category.id, MenuItem.name == item_data["name"])
            )
            if exists:
                continue
            db.add(
                MenuItem(
                    category_id=category.id,
                    name=item_data["name"],
                    description=item_data["description"],
                    price=Decimal(str(item_data["price"])),
                    image_url=item_data["image_url"],
                    is_signature=item_data["is_signature"],
                    is_available=True,
                    display_order=item_order,
                )
            )
            created_items += 1

    db.commit()
    logger.info("Menu seeded (%s new items)", created_items)


# ========== Reviews & closed dates ==========


def seed_reviews(db: Session) -> None:
    created = 0
    for review_data in REVIEWS:
        exists = db.scalar(
            select(Review.id).where(
                Review.customer_name == review_data["customer_name"],
                Review.review_text == review_data["review_text"],
            )
        )
        if not exists:
            db.add(Review(**review_data, is_visible=True))
            created += 1
    db.commit()
    logger.info("Reviews seeded (%s new)", created)


def seed_closed_dates(db: Session) -> None:
    for entry in CLOSED_DATES:
        day = dt.date.fromisoformat(entry["date"])
        if not db.scalar(select(ClosedDate.id).where(ClosedDate.date == day)):
            db.add(ClosedDate(date=day, reason=entry["reason"]))
    db.commit()


# ========== Entry point ==========


def run_seed(db: Session) -> None:
    settings_service.get_settings(db)
    seed_admin(db)
    seed_menu(db)
    seed_reviews(db)
    seed_closed_dates(db)


if __name__ == "__main__":
    configure_logging(get_settings().log_level)
    with SessionLocal() as session:
        run_seed(session)
    logger.info("Seed finished")
