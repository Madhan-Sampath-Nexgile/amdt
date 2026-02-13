# Backend (Python + SQLite)

## 1) Create virtual environment

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## 2) Run API server

```powershell
uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

## 3) API base URL

Use `http://127.0.0.1:8000/api`.

## Seeded users

- Email: `admin@nexgile.com`
- Password: `password123`
- 2FA code: `123456`

- Email: `user@gmail.com`
- Password: `google-oauth` (used by social-login seed account)
- 2FA code: `123456`
