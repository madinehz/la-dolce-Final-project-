import os

# ========== Test configuration (must run before the app is imported) ==========
# Tests never touch your development database: they use TEST_DATABASE_URL if set,
# otherwise a throwaway in-memory SQLite database.
os.environ["DATABASE_URL"] = os.environ.get("TEST_DATABASE_URL") or "sqlite+pysqlite:///:memory:"
os.environ["SECRET_KEY"] = "test-secret-key-for-pytest-only-0123456789"
os.environ["ENVIRONMENT"] = "test"
os.environ["CORS_ORIGINS"] = "http://localhost:5173"
os.environ["TIMEZONE"] = "Europe/Istanbul"
os.environ["LOG_LEVEL"] = "WARNING"

import datetime as dt  # noqa: E402

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.core.dependencies import get_now  # noqa: E402
from app.db.base import Base  # noqa: E402
from app.db.database import SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Reservation, ReservationStatus  # noqa: E402
from app.services import auth_service, settings_service  # noqa: E402
from app.services.reservation_service import new_reference  # noqa: E402

# Monday 7 January 2030, 10:00 in Istanbul (07:00 UTC)
FIXED_NOW = dt.datetime(2030, 1, 7, 7, 0, tzinfo=dt.timezone.utc)
TODAY = dt.date(2030, 1, 7)
TUESDAY = dt.date(2030, 1, 8)
FRIDAY = dt.date(2030, 1, 11)

ADMIN_EMAIL = "admin@ladolce.com"
ADMIN_PASSWORD = "Str0ng-Test-Passw0rd!"


# ========== Database & client ==========


@pytest.fixture(autouse=True)
def database():
    Base.metadata.create_all(engine)
    yield
    Base.metadata.drop_all(engine)


@pytest.fixture
def db():
    with SessionLocal() as session:
        yield session


@pytest.fixture
def client():
    app.dependency_overrides[get_now] = lambda: FIXED_NOW
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


# ========== Admin ==========


@pytest.fixture
def admin(db):
    return auth_service.create_admin(db, name="Test Admin", email=ADMIN_EMAIL, password=ADMIN_PASSWORD)


@pytest.fixture
def auth_headers(client, admin):
    response = client.post("/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert response.status_code == 200, response.text
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


# ========== Helpers ==========


@pytest.fixture
def set_settings(db):
    def update(**values):
        settings = settings_service.get_settings(db)
        for field, value in values.items():
            setattr(settings, field, value)
        db.commit()

    return update


@pytest.fixture
def make_reservation(db):
    def create(
        *,
        day: dt.date = TUESDAY,
        time: str = "19:00",
        guests: int = 2,
        status: ReservationStatus = ReservationStatus.CONFIRMED,
        created_at: dt.datetime = FIXED_NOW,
        email: str = "existing@example.com",
        phone: str = "+90 555 000 0000",
    ) -> Reservation:
        settings_service.get_settings(db)
        reservation = Reservation(
            reference=new_reference(db),
            customer_name="Existing Guest",
            email=email,
            phone=phone,
            reservation_date=day,
            reservation_time=dt.time.fromisoformat(time),
            guests=guests,
            status=status,
            duration_minutes=120,
            created_at=created_at,
            updated_at=created_at,
        )
        db.add(reservation)
        db.commit()
        db.refresh(reservation)
        return reservation

    return create


def reservation_payload(**overrides) -> dict:
    payload = {
        "customer_name": "Amin Mohammadi",
        "email": "amin@example.com",
        "phone": "+90 532 123 4567",
        "reservation_date": TUESDAY.isoformat(),
        "reservation_time": "19:00",
        "guests": 2,
        "special_request": "Window table, please",
    }
    payload.update(overrides)
    return payload
