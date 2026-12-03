# SolarWise

Independent rooftop solar planning and savings estimation platform for Indian households and small businesses.

## Project Structure

- `frontend/` — React + Vite + TypeScript + Tailwind CSS + Recharts + Leaflet (OpenStreetMap)
- `backend/` — Python FastAPI + Pydantic + Supabase client configuration (placeholder data mode until calculation engine and live Supabase tables are wired)

## Environment Setup

### Backend
Copy `backend/.env.example` to `backend/.env` and provide your Supabase project settings when ready:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` or `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL` (optional direct PostgreSQL URI)

Run `backend/supabase_schema.sql` in the Supabase SQL Editor to create the `assessments` and `rooftop_assessments` tables. Without live Supabase credentials, the backend persists records using a local JSON fallback (`backend/.local_assessments.json`).

> Never store Supabase service keys or PostgreSQL credentials inside `frontend/` or `VITE_*` variables.

## Running Locally

### 1. Start the FastAPI backend
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

### 2. Start the React + Vite frontend
```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173`.
