from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response, status

from app.core.dependencies import DbSession, Now, get_current_admin
from app.schemas.common import Page
from app.schemas.contact import ContactCreate, ContactRead, ContactReceipt, ReadStatusUpdate
from app.services import contact_service

router = APIRouter(prefix="/contact", tags=["Contact"])
admin_router = APIRouter(
    prefix="/admin/contact", tags=["Admin · Messages"], dependencies=[Depends(get_current_admin)]
)


@router.post("", response_model=ContactReceipt, status_code=status.HTTP_201_CREATED, summary="Send a message")
def send_message(payload: ContactCreate, db: DbSession, now: Now):
    return contact_service.create_message(db, payload, now)


@admin_router.get("", response_model=Page[ContactRead], summary="Inbox (newest first)")
def admin_list_messages(
    db: DbSession,
    is_read: bool | None = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
):
    items, total = contact_service.list_messages(db, is_read=is_read, page=page, page_size=page_size)
    return Page[ContactRead](
        items=[ContactRead.model_validate(item) for item in items], total=total, page=page, page_size=page_size
    )


@admin_router.patch("/{message_id}/read", response_model=ContactRead, summary="Mark as read (or unread)")
def admin_mark_read(message_id: int, db: DbSession, payload: ReadStatusUpdate | None = None):
    is_read = payload.is_read if payload else True
    return contact_service.set_read(db, message_id, is_read)


@admin_router.delete("/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_message(message_id: int, db: DbSession):
    contact_service.delete_message(db, message_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
