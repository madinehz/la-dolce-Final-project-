from fastapi import APIRouter, Depends

from app.core.dependencies import DbSession, Now, get_current_admin
from app.schemas.dashboard import DashboardSummary
from app.services import dashboard_service

admin_router = APIRouter(prefix="/admin/dashboard", tags=["Admin · Dashboard"], dependencies=[Depends(get_current_admin)])


@admin_router.get("", response_model=DashboardSummary, summary="Numbers for the admin home screen")
def read_dashboard(db: DbSession, now: Now):
    return dashboard_service.get_summary(db, now)
