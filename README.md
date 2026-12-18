# La Dolce — Restaurant Website with Online Reservations and Admin Panel

A full-stack website for a modern Italian restaurant in Istanbul. Customers browse the menu and book a table online; staff manage reservations, the menu, reviews, messages and opening hours from a protected admin panel.

**GitHub repository:** https://github.com/madinehz/la-dolce-Final-project-

**Live demo:** https://la-dolce-lime.vercel.app (API: https://la-dolce-api.onrender.com/docs)

> The free API server sleeps when idle, so the first request can take up to a minute.

**Author:** Madineh Zamani — 230408909 (individual project)

## Features

**Customer website**

- Home: hero, signature dishes, featured menu with category tabs, gallery preview and reviews slider
- Menu: dishes grouped by category with a sticky category filter
- Reservation: pick a date and guests, see free time slots from the server, get a booking code
- About, Gallery, Reviews and Contact pages; the contact form stores messages for the staff
- Responsive layout, mobile menu and a custom 404 page

**Admin panel** (`/admin`, login required)

- Dashboard with today's bookings and counts
- Reservations: filter, search, confirm, cancel, complete, no-show
- Menu: add, edit and delete categories and dishes
- Reviews: add, edit, show or hide
- Messages: read, mark as read, delete
- Settings: restaurant details, opening hours, booking rules and closed dates

## Tech stack

| Part | Technologies |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS v4, React Router, Lucide icons |
| Backend | Python, FastAPI, SQLAlchemy 2, Alembic, Pydantic, JWT + bcrypt |
| Database | PostgreSQL |
| Tests | pytest |

## Project structure

```
la-dolce-v2/
├── frontend/          React app
│   └── src/
│       ├── admin/       Admin panel (pages, components, auth context)
│       ├── components/  Shared UI, layout, menu, reviews, gallery
│       ├── pages/       One folder per page
│       ├── services/    All requests to the backend API
│       ├── hooks/ utils/ data/ context/ layouts/
└── backend/           FastAPI app
    ├── app/
    │   ├── core/        Settings, security, errors
    │   ├── db/          Engine and sessions
    │   ├── models/      Database tables
    │   ├── schemas/     Request and response validation
    │   ├── services/    Business logic (booking rules, availability)
    │   └── routers/     API endpoints
    ├── alembic/       Database migrations
    └── tests/         pytest suite
```

## Requirements

- Node.js 20 or newer
- Python 3.12 or newer
- PostgreSQL 16 or newer

## Setup and run

### 1. Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

macOS / Linux: `source .venv/bin/activate` instead of the second line.

Create the database:

```powershell
psql -U postgres -c "CREATE DATABASE la_dolce;"
```

Create the configuration file and fill it in:

```powershell
copy .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

In `.env` set `DATABASE_URL` (your PostgreSQL user, password and the `la_dolce` database), paste the generated value into `SECRET_KEY`, and choose `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the admin login.

Create the tables, add sample data and start the API:

```powershell
alembic upgrade head
python -m app.seed
uvicorn app.main:app --reload
```

The API runs at http://localhost:8000. Documentation: http://localhost:8000/docs

### 2. Frontend

Open a second terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env` with this line:

```
VITE_API_URL=http://localhost:8000/api
```

Start the website:

```powershell
npm run dev
```

Open http://localhost:5173 (use `localhost`, not `127.0.0.1`, because the API only allows `localhost:5173`).

The admin panel is at http://localhost:5173/admin. Log in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend/.env`.

### 3. Tests

```powershell
cd backend
pytest
```

The tests use a temporary SQLite database, so they do not touch PostgreSQL.