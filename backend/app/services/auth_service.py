from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.logging import get_logger
from app.core.security import dummy_password_hash, hash_password, verify_password
from app.models import AdminUser
from app.utils.text import normalize_email

logger = get_logger("auth")


def authenticate(db: Session, email: str, password: str) -> AdminUser | None:
    admin = db.scalar(select(AdminUser).where(AdminUser.email == normalize_email(email)))

    if admin is None:
        verify_password(password, dummy_password_hash())
        logger.warning("Failed login attempt (unknown email)")
        return None
    if not verify_password(password, admin.password_hash):
        logger.warning("Failed login attempt for admin #%s (wrong password)", admin.id)
        return None
    if not admin.is_active:
        logger.warning("Login attempt for inactive admin #%s", admin.id)
        return None

    logger.info("Admin #%s logged in", admin.id)
    return admin


def create_admin(db: Session, *, name: str, email: str, password: str) -> AdminUser:
    admin = AdminUser(name=name, email=normalize_email(email), password_hash=hash_password(password), is_active=True)
    db.add(admin)
    db.commit()
    db.refresh(admin)
    return admin
