from fastapi import APIRouter, Depends

from app.core.dependencies import DbSession, get_current_admin
from app.schemas.settings import SettingsAdmin, SettingsPublic, SettingsUpdate
from app.services import settings_service

router = APIRouter(prefix="/settings", tags=["Settings"])
admin_router = APIRouter(
    prefix="/admin/settings", tags=["Admin · Settings"], dependencies=[Depends(get_current_admin)]
)


@router.get("", response_model=SettingsPublic, summary="Public restaurant information")
def read_public_settings(db: DbSession):
    return settings_service.get_settings(db)


@admin_router.get("", response_model=SettingsAdmin, summary="All settings, including capacity rules")
def admin_read_settings(db: DbSession):
    return settings_service.get_settings(db)


@admin_router.patch("", response_model=SettingsAdmin, summary="Update any subset of settings")
def admin_update_settings(payload: SettingsUpdate, db: DbSession):
    return settings_service.update_settings(db, payload)
