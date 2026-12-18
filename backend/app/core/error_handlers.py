from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.core.exceptions import AppError
from app.core.logging import get_logger

logger = get_logger("errors")


# ========== Every error leaves the API as {"detail": "..."} ==========


def clean_message(message: str) -> str:
    return message.removeprefix("Value error, ").removeprefix("Assertion failed, ")


async def handle_app_error(_request: Request, error: AppError) -> JSONResponse:
    return JSONResponse(status_code=error.status_code, content={"detail": error.detail})


async def handle_validation_error(_request: Request, error: RequestValidationError) -> JSONResponse:
    """422 with one message per field. Input values are never echoed back."""
    errors = []
    for item in error.errors():
        location = [str(part) for part in item.get("loc", ()) if part not in ("body", "query", "path")]
        errors.append({"field": ".".join(location) or None, "message": clean_message(item.get("msg", "Invalid value"))})
    return JSONResponse(
        status_code=422,
        content={"detail": "Some fields are missing or invalid.", "errors": errors},
    )


async def handle_integrity_error(_request: Request, error: IntegrityError) -> JSONResponse:
    logger.warning("Database integrity error: %s", error.orig.__class__.__name__)
    return JSONResponse(
        status_code=status.HTTP_409_CONFLICT,
        content={"detail": "This change conflicts with existing data."},
    )


async def handle_database_error(_request: Request, _error: SQLAlchemyError) -> JSONResponse:
    logger.exception("Database error")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "The service is temporarily unavailable. Please try again later."},
    )


async def handle_unexpected_error(_request: Request, _error: Exception) -> JSONResponse:
    logger.exception("Unexpected error")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected error occurred. Please try again later."},
    )


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, handle_app_error)
    app.add_exception_handler(RequestValidationError, handle_validation_error)
    app.add_exception_handler(IntegrityError, handle_integrity_error)
    app.add_exception_handler(SQLAlchemyError, handle_database_error)
    app.add_exception_handler(Exception, handle_unexpected_error)
