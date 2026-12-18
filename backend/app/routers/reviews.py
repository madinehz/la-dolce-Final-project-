from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response, status

from app.core.dependencies import DbSession, get_current_admin
from app.schemas.common import Page
from app.schemas.review import ReviewAdmin, ReviewCreate, ReviewPublic, ReviewUpdate, ReviewVisibility
from app.services import review_service

router = APIRouter(prefix="/reviews", tags=["Reviews"])
admin_router = APIRouter(
    prefix="/admin/reviews", tags=["Admin · Reviews"], dependencies=[Depends(get_current_admin)]
)


@router.get("", response_model=list[ReviewPublic], summary="Visible reviews")
def read_reviews(db: DbSession):
    return review_service.list_visible_reviews(db)


@admin_router.get("", response_model=Page[ReviewAdmin], summary="All reviews")
def admin_list_reviews(
    db: DbSession,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
):
    items, total = review_service.list_all_reviews(db, page, page_size)
    return Page[ReviewAdmin](
        items=[ReviewAdmin.model_validate(item) for item in items], total=total, page=page, page_size=page_size
    )


@admin_router.post("", response_model=ReviewAdmin, status_code=status.HTTP_201_CREATED)
def admin_create_review(payload: ReviewCreate, db: DbSession):
    return review_service.create_review(db, payload)


@admin_router.patch("/{review_id}", response_model=ReviewAdmin)
def admin_update_review(review_id: int, payload: ReviewUpdate, db: DbSession):
    return review_service.update_review(db, review_id, payload)


@admin_router.patch("/{review_id}/visibility", response_model=ReviewAdmin, summary="Show or hide on the website")
def admin_set_visibility(review_id: int, payload: ReviewVisibility, db: DbSession):
    return review_service.set_visibility(db, review_id, payload.is_visible)


@admin_router.delete("/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_review(review_id: int, db: DbSession):
    review_service.delete_review(db, review_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
