from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.error_handlers import register_error_handlers
from app.core.logging import configure_logging, get_logger
from app.routers import auth, contact, dashboard, health, menu, reservations, reviews, schedule, settings

logger = get_logger("app")

DESCRIPTION = """
REST API for the **La Dolce** restaurant website and its future admin panel.

* Public endpoints power the website: menu, reviews, settings, availability, reservations, contact.
* `/api/admin/...` endpoints need a Bearer token from **POST /api/auth/login**.
"""


@asynccontextmanager
async def lifespan(_app: FastAPI):
    logger.info("La Dolce API started (%s)", get_settings().environment)
    yield
    logger.info("La Dolce API stopped")


def create_app() -> FastAPI:
    config = get_settings()
    configure_logging(config.log_level)

    # ---------- App + docs (docs are hidden in production) ----------
    app = FastAPI(
        title=config.app_name,
        version="1.0.0",
        description=DESCRIPTION,
        lifespan=lifespan,
        docs_url=None if config.is_production else "/docs",
        redoc_url=None if config.is_production else "/redoc",
        openapi_url=None if config.is_production else "/openapi.json",
    )

    # ---------- CORS ----------
    app.add_middleware(
        CORSMiddleware,
        allow_origins=config.cors_origin_list,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    register_error_handlers(app)

    # ---------- Routes (all under /api) ----------
    routers = [
        health.router,
        auth.router,
        settings.router,
        menu.router,
        reviews.router,
        reservations.router,
        contact.router,
        dashboard.admin_router,
        settings.admin_router,
        menu.admin_router,
        reviews.admin_router,
        reservations.admin_router,
        contact.admin_router,
        schedule.admin_router,
    ]
    for router in routers:
        app.include_router(router, prefix="/api")

    return app


app = create_app()
