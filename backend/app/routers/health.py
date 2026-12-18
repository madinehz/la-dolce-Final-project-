from fastapi import APIRouter, status
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.dependencies import DbSession

router = APIRouter(prefix="/health", tags=["Health"])


@router.get("", summary="Is the API running?")
def health() -> dict:
    return {"status": "ok"}


@router.get("/db", summary="Can the API reach the database?")
def database_health(db: DbSession):
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        return JSONResponse(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, content={"status": "unavailable"})
    return {"status": "ok", "database": "ok"}
