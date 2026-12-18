# La Dolce — Backend API

FastAPI + PostgreSQL + SQLAlchemy 2 + Alembic. Powers the La Dolce website and a future admin panel.

```
Website / Admin panel  →  REST API (routers)  →  services (business rules)  →  SQLAlchemy  →  PostgreSQL
```

## Quick start (Windows / PowerShell)

### 1. Python environment

```powershell
cd C:\Users\hp\Desktop\la-dolce\backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

> Using Anaconda instead? `conda create -n ladolce python=3.12` → `conda activate ladolce` → `pip install -r requirements.txt`

### 2. Run the tests first (no database needed)

```powershell
pytest
```

Tests use a temporary in-memory SQLite database, so they work before PostgreSQL is installed.
To run them against PostgreSQL instead, set `TEST_DATABASE_URL` (use a **separate** test database).

### 3. PostgreSQL

Install PostgreSQL 16 (https://www.postgresql.org/download/windows/), then create a database:

```powershell
psql -U postgres -c "CREATE DATABASE la_dolce;"
```

### 4. Configuration

```powershell
copy .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Edit `.env`: set `DATABASE_URL`, paste the generated value into `SECRET_KEY`, and choose `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

### 5. Create tables, add sample data, start the API

```powershell
alembic upgrade head
python -m app.seed
uvicorn app.main:app --reload
```

- API docs: http://localhost:8000/docs (Swagger) and http://localhost:8000/redoc
- Health: http://localhost:8000/api/health and http://localhost:8000/api/health/db
- Log in: **POST /api/auth/login**, then click **Authorize** in `/docs` and paste the token.

## Project structure

| Folder | What lives there |
| --- | --- |
| `app/core` | Settings (.env), security (bcrypt + JWT), dependencies, error handling, logging |
| `app/db` | Engine, sessions, declarative base |
| `app/models` | SQLAlchemy tables |
| `app/schemas` | Pydantic request / response shapes and validation |
| `app/services` | Business logic — routers stay thin |
| `app/services/booking_rules.py` | Pure reservation engine: slots, overlaps, capacity (no database) |
| `app/routers` | HTTP endpoints only |
| `alembic/versions` | Database migrations |
| `tests` | pytest suite |

## Endpoints

**Public**

| Method | Path | |
| --- | --- | --- |
| GET | `/api/health`, `/api/health/db` | Health checks |
| GET | `/api/settings` | Public restaurant info and booking limits |
| GET | `/api/menu` | Menu grouped by category (`?category_id=`) |
| GET | `/api/menu/categories`, `/api/menu/categories/{id}` | Categories |
| GET | `/api/menu/items`, `/api/menu/items/{id}` | Items (`?category_id=`, `?signature=true`) |
| GET | `/api/reviews` | Visible reviews |
| GET | `/api/reservations/availability?date=YYYY-MM-DD&guests=2` | Time slots |
| POST | `/api/reservations` | Book a table |
| GET | `/api/reservations/{reference}` | Look up a booking (e.g. `LD-7K3QX9PA`) |
| POST | `/api/reservations/{reference}/cancel` | Customer cancellation (needs the booking email) |
| POST | `/api/contact` | Contact form |
| POST | `/api/auth/login` | Admin login |

**Admin** (Bearer token required)

| Area | Endpoints |
| --- | --- |
| Auth | `GET /api/auth/me`, `POST /api/auth/logout` |
| Dashboard | `GET /api/admin/dashboard` |
| Reservations | `GET /api/admin/reservations` (filters: `date`, `date_from`, `date_to`, `status`, `search`, paging) · `GET/PATCH /{id}` · `POST /{id}/confirm`, `/cancel`, `/complete`, `/no-show` |
| Menu | `GET/POST /api/admin/menu/categories` · `PATCH/DELETE /categories/{id}` · `GET/POST /api/admin/menu/items` · `PATCH/DELETE /items/{id}` · `PATCH /items/{id}/availability` |
| Reviews | `GET/POST /api/admin/reviews` · `PATCH/DELETE /{id}` · `PATCH /{id}/visibility` |
| Messages | `GET /api/admin/contact` (`?is_read=`) · `PATCH /{id}/read` · `DELETE /{id}` |
| Settings | `GET/PATCH /api/admin/settings` |
| Schedule | `GET/POST /api/admin/closed-dates` · `DELETE /{id}` · `GET/POST /api/admin/reservation-blocks` · `DELETE /{id}` |

Errors always look like `{"detail": "..."}`. Validation errors (422) also include
`"errors": [{"field": "email", "message": "..."}]`.

## Reservation rules

All limits live in the `restaurant_settings` table and can be changed through `PATCH /api/admin/settings`.

| Rule | Default |
| --- | --- |
| Opening hours | Mon–Thu & Sun 12:00–22:00, Fri–Sat 12:00–24:00 |
| Slot interval / last seating | every 30 min, last seating 90 min before closing |
| Reservation duration | 120 min (occupies capacity for the whole interval) |
| Guests per booking | 1–10 |
| Capacity | 40 guests seated at the same time |
| Minimum notice / maximum advance | 60 minutes / 60 days |
| Auto-confirm | parties up to 6 are confirmed instantly, larger ones are `pending` |
| Pending hold | a pending booking holds seats for 60 min; after that it stops blocking capacity until confirmed (confirming re-checks capacity) |
| Customer cancellation | allowed online until 24 h before; admins can cancel any time |
| Duplicates | same email + phone + date + time within 10 min → `409` with the existing reference |

**Capacity uses time intervals, not start times.** A 19:00 booking occupies 19:00–21:00, so a new
20:00 booking is checked against everyone seated between 20:00 and 22:00. The peak number of
seated guests in that window plus the new party must not exceed capacity.

**Status flow:** `pending → confirmed | cancelled`, `confirmed → cancelled | completed | no_show`.
`completed` and `no_show` are only possible once the reservation time has passed.

**Concurrency:** on PostgreSQL, bookings for the same day take a transaction-level advisory lock,
so two simultaneous requests can't both take the last seats.

**Status codes:** invalid choices (past time, outside hours, guest count) → `400`;
unavailable (closed date, blocked time, full, duplicate) → `409`.

## Migrations

Every change to a model needs a migration:

```powershell
alembic revision --autogenerate -m "describe the change"
alembic upgrade head
```

`tests/test_migrations.py` fails if the migrations and the models drift apart.

## Production checklist

- `ENVIRONMENT=production` hides `/docs` and refuses a weak `SECRET_KEY` or a `*` CORS origin.
- Set `CORS_ORIGINS` to the real website address(es).
- Never commit `.env` (already in `.gitignore`).
- Run behind HTTPS, e.g. `uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2` behind a reverse proxy.
- Run `alembic upgrade head` on every deployment.
