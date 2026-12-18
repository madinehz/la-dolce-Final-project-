from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.core.logging import get_logger
from app.models import MenuCategory, MenuItem
from app.schemas.menu import (
    CategoryCreate,
    CategoryPublic,
    CategoryUpdate,
    CategoryWithItems,
    MenuItemCreate,
    MenuItemPublic,
    MenuItemUpdate,
    MenuResponse,
)
from app.utils.updates import apply_changes, get_changes

logger = get_logger("menu")


# ========== Public menu (active categories, available items only) ==========


def public_items_query():
    return (
        select(MenuItem)
        .join(MenuItem.category)
        .where(MenuItem.is_available.is_(True), MenuCategory.is_active.is_(True))
        .order_by(MenuItem.display_order, MenuItem.id)
    )


def list_public_categories(db: Session) -> list[MenuCategory]:
    return list(
        db.scalars(
            select(MenuCategory)
            .where(MenuCategory.is_active.is_(True))
            .order_by(MenuCategory.display_order, MenuCategory.id)
        )
    )


def get_public_menu(db: Session, category_id: int | None = None) -> MenuResponse:
    categories = list_public_categories(db)
    if category_id is not None:
        categories = [category for category in categories if category.id == category_id]

    items_by_category: dict[int, list[MenuItemPublic]] = {}
    for item in db.scalars(public_items_query()):
        items_by_category.setdefault(item.category_id, []).append(MenuItemPublic.model_validate(item))

    return MenuResponse(
        categories=[
            CategoryWithItems(
                **CategoryPublic.model_validate(category).model_dump(),
                items=items_by_category.get(category.id, []),
            )
            for category in categories
        ]
    )


def get_public_category(db: Session, category_id: int) -> CategoryWithItems:
    category = db.get(MenuCategory, category_id)
    if category is None or not category.is_active:
        raise NotFoundError("Category not found.")
    items = db.scalars(public_items_query().where(MenuItem.category_id == category_id))
    return CategoryWithItems(
        **CategoryPublic.model_validate(category).model_dump(),
        items=[MenuItemPublic.model_validate(item) for item in items],
    )


def list_public_items(db: Session, category_id: int | None = None, signature: bool | None = None) -> list[MenuItem]:
    statement = public_items_query()
    if category_id is not None:
        statement = statement.where(MenuItem.category_id == category_id)
    if signature is not None:
        statement = statement.where(MenuItem.is_signature.is_(signature))
    return list(db.scalars(statement))


def get_public_item(db: Session, item_id: int) -> MenuItem:
    item = db.scalar(public_items_query().where(MenuItem.id == item_id))
    if item is None:
        raise NotFoundError("Menu item not found.")
    return item


# ========== Admin: categories ==========


def list_all_categories(db: Session) -> list[MenuCategory]:
    return list(db.scalars(select(MenuCategory).order_by(MenuCategory.display_order, MenuCategory.id)))


def get_category(db: Session, category_id: int) -> MenuCategory:
    category = db.get(MenuCategory, category_id)
    if category is None:
        raise NotFoundError("Category not found.")
    return category


def ensure_unique_category_name(db: Session, name: str, exclude_id: int | None = None) -> None:
    statement = select(MenuCategory.id).where(func.lower(MenuCategory.name) == name.lower())
    if exclude_id is not None:
        statement = statement.where(MenuCategory.id != exclude_id)
    if db.scalar(statement) is not None:
        raise ConflictError(f"A category named '{name}' already exists.")


def create_category(db: Session, payload: CategoryCreate) -> MenuCategory:
    ensure_unique_category_name(db, payload.name)
    category = MenuCategory(**payload.model_dump())
    db.add(category)
    db.commit()
    db.refresh(category)
    logger.info("Menu category created: %s", category.name)
    return category


def update_category(db: Session, category_id: int, payload: CategoryUpdate) -> MenuCategory:
    category = get_category(db, category_id)
    changes = get_changes(payload, nullable={"description"})
    if "name" in changes:
        ensure_unique_category_name(db, changes["name"], exclude_id=category.id)
    apply_changes(category, changes)
    db.commit()
    db.refresh(category)
    return category


def delete_category(db: Session, category_id: int) -> None:
    category = get_category(db, category_id)
    has_items = db.scalar(select(MenuItem.id).where(MenuItem.category_id == category.id).limit(1))
    if has_items is not None:
        raise ConflictError("This category still has menu items. Move or delete them first.")
    db.delete(category)
    db.commit()
    logger.info("Menu category deleted: %s", category.name)


# ========== Admin: items ==========


def list_all_items(db: Session, category_id: int | None = None) -> list[MenuItem]:
    statement = select(MenuItem).order_by(MenuItem.category_id, MenuItem.display_order, MenuItem.id)
    if category_id is not None:
        statement = statement.where(MenuItem.category_id == category_id)
    return list(db.scalars(statement))


def get_item(db: Session, item_id: int) -> MenuItem:
    item = db.get(MenuItem, item_id)
    if item is None:
        raise NotFoundError("Menu item not found.")
    return item


def create_item(db: Session, payload: MenuItemCreate) -> MenuItem:
    get_category(db, payload.category_id)
    item = MenuItem(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    logger.info("Menu item created: %s", item.name)
    return item


def update_item(db: Session, item_id: int, payload: MenuItemUpdate) -> MenuItem:
    item = get_item(db, item_id)
    changes = get_changes(payload, nullable={"image_url"})
    if "category_id" in changes:
        get_category(db, changes["category_id"])
    apply_changes(item, changes)
    db.commit()
    db.refresh(item)
    return item


def set_item_availability(db: Session, item_id: int, is_available: bool) -> MenuItem:
    item = get_item(db, item_id)
    item.is_available = is_available
    db.commit()
    db.refresh(item)
    logger.info("Menu item %s is now %s", item.name, "available" if is_available else "unavailable")
    return item


def delete_item(db: Session, item_id: int) -> None:
    item = get_item(db, item_id)
    db.delete(item)
    db.commit()
    logger.info("Menu item deleted: %s", item.name)
