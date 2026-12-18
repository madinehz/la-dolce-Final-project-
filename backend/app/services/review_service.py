from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models import Review
from app.schemas.review import ReviewCreate, ReviewUpdate
from app.utils.pagination import paginate
from app.utils.updates import apply_changes, get_changes


def list_visible_reviews(db: Session) -> list[Review]:
    return list(
        db.scalars(select(Review).where(Review.is_visible.is_(True)).order_by(Review.created_at.desc(), Review.id.desc()))
    )


def list_all_reviews(db: Session, page: int = 1, page_size: int = 20) -> tuple[list[Review], int]:
    statement = select(Review).order_by(Review.created_at.desc(), Review.id.desc())
    return paginate(db, statement, page, page_size)


def get_review(db: Session, review_id: int) -> Review:
    review = db.get(Review, review_id)
    if review is None:
        raise NotFoundError("Review not found.")
    return review


def create_review(db: Session, payload: ReviewCreate) -> Review:
    review = Review(**payload.model_dump())
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


def update_review(db: Session, review_id: int, payload: ReviewUpdate) -> Review:
    review = get_review(db, review_id)
    apply_changes(review, get_changes(payload, nullable={"avatar_url"}))
    db.commit()
    db.refresh(review)
    return review


def set_visibility(db: Session, review_id: int, is_visible: bool) -> Review:
    review = get_review(db, review_id)
    review.is_visible = is_visible
    db.commit()
    db.refresh(review)
    return review


def delete_review(db: Session, review_id: int) -> None:
    db.delete(get_review(db, review_id))
    db.commit()
