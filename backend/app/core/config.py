from functools import lru_cache
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

INSECURE_SECRET_KEYS = {"", "CHANGE_ME", "change-me", "secret", "changeme"}


# ========== Application settings (read from environment / .env) ==========


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # ---------- App ----------
    app_name: str = "La Dolce API"
    environment: str = Field(default="development", pattern="^(development|test|production)$")
    log_level: str = "INFO"

    # ---------- Database ----------
    database_url: str

    # ---------- Security ----------
    secret_key: str
    access_token_expire_minutes: int = Field(default=60, ge=5, le=1440)
    jwt_algorithm: str = "HS256"

    # ---------- CORS ----------
    cors_origins: str = "http://localhost:5173"

    # ---------- Restaurant ----------
    timezone: str = "Europe/Istanbul"
    duplicate_window_minutes: int = Field(default=10, ge=1, le=1440)

    # ---------- Development admin (seed only) ----------
    admin_name: str = "Restaurant Admin"
    admin_email: str | None = None
    admin_password: str | None = None

    @property
    def is_production(self) -> bool:
        return self.environment == "production"

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip().rstrip("/") for origin in self.cors_origins.split(",") if origin.strip()]

    @field_validator("timezone")
    @classmethod
    def check_timezone(cls, value: str) -> str:
        try:
            ZoneInfo(value)
        except ZoneInfoNotFoundError as error:
            raise ValueError(f"Unknown timezone: {value}") from error
        return value

    @model_validator(mode="after")
    def check_production_safety(self) -> "Settings":
        if self.is_production:
            if self.secret_key in INSECURE_SECRET_KEYS or len(self.secret_key) < 32:
                raise ValueError("SECRET_KEY must be a long random value in production.")
            if "*" in self.cors_origin_list:
                raise ValueError("Wildcard CORS origins are not allowed in production.")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
