from fastapi import APIRouter, Depends, Response, status

from app.core.dependencies import DbSession, get_current_admin
from app.schemas.menu import (
    CategoryAdmin,
    CategoryCreate,
    CategoryPublic,
    CategoryUpdate,
    CategoryWithItems,
    MenuItemAdmin,
    MenuItemAvailability,
    MenuItemCreate,
    MenuItemPublic,
    MenuItemUpdate,
    MenuResponse,
)
from app.services import menu_service

router = APIRouter(prefix="/menu", tags=["Menu"])
admin_router = APIRouter(
    prefix="/admin/menu", tags=["Admin · Menu"], dependencies=[Depends(get_current_admin)]
)


# ========== Public ==========


@router.get("", response_model=MenuResponse, summary="Full menu grouped by category")
def read_menu(db: DbSession, category_id: int | None = None):
    return menu_service.get_public_menu(db, category_id)


@router.get("/categories", response_model=list[CategoryPublic], summary="Active categories")
def read_categories(db: DbSession):
    return menu_service.list_public_categories(db)


@router.get("/categories/{category_id}", response_model=CategoryWithItems, summary="One category with its items")
def read_category(category_id: int, db: DbSession):
    return menu_service.get_public_category(db, category_id)


@router.get("/items", response_model=list[MenuItemPublic], summary="Available items, optionally filtered")
def read_items(db: DbSession, category_id: int | None = None, signature: bool | None = None):
    return menu_service.list_public_items(db, category_id, signature)


@router.get("/items/{item_id}", response_model=MenuItemPublic, summary="One available menu item")
def read_item(item_id: int, db: DbSession):
    return menu_service.get_public_item(db, item_id)


# ========== Admin: categories ==========


@admin_router.get("/categories", response_model=list[CategoryAdmin], summary="All categories")
def admin_list_categories(db: DbSession):
    return menu_service.list_all_categories(db)


@admin_router.post("/categories", response_model=CategoryAdmin, status_code=status.HTTP_201_CREATED)
def admin_create_category(payload: CategoryCreate, db: DbSession):
    return menu_service.create_category(db, payload)


@admin_router.patch("/categories/{category_id}", response_model=CategoryAdmin)
def admin_update_category(category_id: int, payload: CategoryUpdate, db: DbSession):
    return menu_service.update_category(db, category_id, payload)


@admin_router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_category(category_id: int, db: DbSession):
    menu_service.delete_category(db, category_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ========== Admin: items ==========


@admin_router.get("/items", response_model=list[MenuItemAdmin], summary="All items, including unavailable")
def admin_list_items(db: DbSession, category_id: int | None = None):
    return menu_service.list_all_items(db, category_id)


@admin_router.post("/items", response_model=MenuItemAdmin, status_code=status.HTTP_201_CREATED)
def admin_create_item(payload: MenuItemCreate, db: DbSession):
    return menu_service.create_item(db, payload)


@admin_router.patch("/items/{item_id}", response_model=MenuItemAdmin)
def admin_update_item(item_id: int, payload: MenuItemUpdate, db: DbSession):
    return menu_service.update_item(db, item_id, payload)


@admin_router.patch("/items/{item_id}/availability", response_model=MenuItemAdmin)
def admin_set_item_availability(item_id: int, payload: MenuItemAvailability, db: DbSession):
    return menu_service.set_item_availability(db, item_id, payload.is_available)


@admin_router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_item(item_id: int, db: DbSession):
    menu_service.delete_item(db, item_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
