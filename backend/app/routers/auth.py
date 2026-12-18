from fastapi import APIRouter, HTTPException, Response, status

from app.core.dependencies import CurrentAdmin, DbSession
from app.core.security import create_access_token
from app.schemas.auth import AdminRead, LoginRequest, TokenResponse
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/login", response_model=TokenResponse, summary="Log in as an administrator")
def login(payload: LoginRequest, db: DbSession):
    admin = auth_service.authenticate(db, payload.email, payload.password)
    if admin is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password.")
    token, expires_in = create_access_token(str(admin.id))
    return TokenResponse(access_token=token, expires_in=expires_in)


@router.get("/me", response_model=AdminRead, summary="The logged-in administrator")
def me(admin: CurrentAdmin):
    return admin


@router.post(
    "/logout",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Log out",
    description="Tokens are stateless and short-lived: the client deletes its token. "
    "This endpoint confirms the token was valid.",
)
def logout(_admin: CurrentAdmin):
    return Response(status_code=status.HTTP_204_NO_CONTENT)
