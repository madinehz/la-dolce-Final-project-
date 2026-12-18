import datetime as dt

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models import ContactMessage
from app.schemas.contact import ContactCreate
from app.services import notification_service
from app.utils.pagination import paginate
from app.utils.text import normalize_email


def create_message(db: Session, payload: ContactCreate, now_utc: dt.datetime) -> ContactMessage:
    message = ContactMessage(
        name=payload.name,
        email=normalize_email(payload.email),
        message=payload.message,
        created_at=now_utc,
    )
    db.add(message)
    db.commit()
    db.refresh(message)
    notification_service.contact_message_received(message)
    return message


def list_messages(
    db: Session, *, is_read: bool | None = None, page: int = 1, page_size: int = 20
) -> tuple[list[ContactMessage], int]:
    statement = select(ContactMessage).order_by(ContactMessage.created_at.desc(), ContactMessage.id.desc())
    if is_read is not None:
        statement = statement.where(ContactMessage.is_read.is_(is_read))
    return paginate(db, statement, page, page_size)


def get_message(db: Session, message_id: int) -> ContactMessage:
    message = db.get(ContactMessage, message_id)
    if message is None:
        raise NotFoundError("Message not found.")
    return message


def set_read(db: Session, message_id: int, is_read: bool) -> ContactMessage:
    message = get_message(db, message_id)
    message.is_read = is_read
    db.commit()
    db.refresh(message)
    return message


def delete_message(db: Session, message_id: int) -> None:
    message = get_message(db, message_id)
    db.delete(message)
    db.commit()
