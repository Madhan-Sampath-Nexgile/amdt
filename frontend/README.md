# AMDT Frontend + Python Backend

This project now includes:
- Angular frontend (`src/`)
- FastAPI backend with SQLite (`backend/`)

## Run frontend

```powershell
npm install
npm start
```

Frontend runs on `http://localhost:4200`.

## Run backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

Backend API runs on `http://127.0.0.1:8000/api`.

## Seeded login

- Email: `admin@nexgile.com`
- Password: `password123`
- 2FA code: `123456`

## Integrated flows

- Login + 2FA now call backend APIs.
- Scenario submission payloads are saved to SQLite for:
  - `scenario1-r`
  - `scenario2-r`
  - `scenario3-r`
