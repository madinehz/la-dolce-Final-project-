# La Dolce — Restaurant Website

Full-stack restaurant website: React + Vite + Tailwind frontend, FastAPI + PostgreSQL backend,
online reservations and an admin panel.

## Structure

```
frontend/   React app (Vite)
backend/    FastAPI API, SQLAlchemy models, Alembic migrations
```

## Backend setup (Windows, PowerShell)

```powershell
cd backend
py -3.14 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env   # then fill in DATABASE_URL and SECRET_KEY
```

## Frontend setup

```powershell
cd frontend
npm install
npm run dev        # http://localhost:5173
```