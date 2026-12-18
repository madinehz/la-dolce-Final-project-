from pydantic import BaseModel

from app.core.exceptions import BadRequestError


def get_changes(payload: BaseModel, nullable: set[str] = frozenset()) -> dict:
    """Fields the client actually sent. Rejects null for columns that can't be empty."""
    changes = payload.model_dump(exclude_unset=True)
    for field, value in changes.items():
        if value is None and field not in nullable:
            raise BadRequestError(f"{field.replace('_', ' ').capitalize()} cannot be empty.")
    return changes


def apply_changes(instance: object, changes: dict) -> None:
    for field, value in changes.items():
        setattr(instance, field, value)
