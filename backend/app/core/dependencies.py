from datetime import datetime, timezone
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.logging import get_logger
from app.core.security import decode_access_token
from app.db.database import get_db
from app.models import AdminUser

logger = get_logger("auth")
bearer_scheme = HTTPBearer(auto_error=False, description="Paste the access token from /api/auth/login")

DbSession = Annotated[Session, Depends(get_db)]


# ========== Current time (overridden in tests) ==========


def get_now() -> datetime:
    return datetime.now(timezone.utc)


Now = Annotated[datetime, Depends(get_now)]


# ========== Current admin from the Bearer token ==========


def unauthorized(detail: str = "Not authenticated.") -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_admin(
    db: DbSession,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
) -> AdminUser:
    if credentials is None:
        raise unauthorized()

    try:
        payload = decode_access_token(credentials.credentials)
        admin_id = int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        logger.warning("Rejected an invalid or expired access token")
        raise unauthorized("Your session is invalid or has expired. Please log in again.") from None

    admin = db.get(AdminUser, admin_id)
    if admin is None or not admin.is_active:
        raise unauthorized("Your session is invalid or has expired. Please log in again.")
    return admin


CurrentAdmin = Annotated[AdminUser, Depends(get_current_admin)]
