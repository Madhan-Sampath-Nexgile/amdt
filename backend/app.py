from __future__ import annotations

import hashlib
import json
import sqlite3
import uuid
from contextlib import closing
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field


BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "app.db"


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def to_iso(dt: datetime) -> str:
    return dt.isoformat()


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with closing(get_connection()) as conn, conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                full_name TEXT NOT NULL,
                role TEXT NOT NULL,
                mfa_code TEXT NOT NULL,
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS pending_auths (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                used INTEGER NOT NULL DEFAULT 0
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                token TEXT UNIQUE NOT NULL,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS scenario_submissions (
                id TEXT PRIMARY KEY,
                scenario_type TEXT NOT NULL,
                created_by TEXT,
                request_payload TEXT NOT NULL,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )

        seed_users = [
            {
                "id": "usr-admin-001",
                "email": "admin@nexgile.com",
                "password": "password123",
                "full_name": "Admin User",
                "role": "System Administrator",
                "mfa_code": "123456",
            },
            {
                "id": "usr-google-001",
                "email": "user@gmail.com",
                "password": "google-oauth",
                "full_name": "Google User",
                "role": "Engineer",
                "mfa_code": "123456",
            },
        ]

        for user in seed_users:
            conn.execute(
                """
                INSERT OR IGNORE INTO users
                (id, email, password_hash, full_name, role, mfa_code, is_active, created_at)
                VALUES (?, ?, ?, ?, ?, ?, 1, ?)
                """,
                (
                    user["id"],
                    user["email"],
                    hash_password(user["password"]),
                    user["full_name"],
                    user["role"],
                    user["mfa_code"],
                    to_iso(now_utc()),
                ),
            )


def get_user_by_email(email: str) -> sqlite3.Row | None:
    with closing(get_connection()) as conn:
        return conn.execute(
            "SELECT * FROM users WHERE email = ? AND is_active = 1",
            (email,),
        ).fetchone()


def get_user_by_id(user_id: str) -> sqlite3.Row | None:
    with closing(get_connection()) as conn:
        return conn.execute(
            "SELECT * FROM users WHERE id = ? AND is_active = 1",
            (user_id,),
        ).fetchone()


def create_pending_auth(email: str) -> str:
    pending_id = f"pa-{uuid.uuid4()}"
    created_at = now_utc()
    expires_at = created_at + timedelta(minutes=10)
    with closing(get_connection()) as conn, conn:
        conn.execute(
            """
            INSERT INTO pending_auths (id, email, created_at, expires_at, used)
            VALUES (?, ?, ?, ?, 0)
            """,
            (pending_id, email, to_iso(created_at), to_iso(expires_at)),
        )
    return pending_id


def get_pending_auth(pending_auth_id: str) -> sqlite3.Row | None:
    with closing(get_connection()) as conn:
        return conn.execute(
            "SELECT * FROM pending_auths WHERE id = ?",
            (pending_auth_id,),
        ).fetchone()


def mark_pending_auth_used(pending_auth_id: str) -> None:
    with closing(get_connection()) as conn, conn:
        conn.execute(
            "UPDATE pending_auths SET used = 1 WHERE id = ?",
            (pending_auth_id,),
        )


def create_session(user_id: str) -> str:
    session_id = f"ses-{uuid.uuid4()}"
    token = f"tok-{uuid.uuid4()}"
    created_at = now_utc()
    expires_at = created_at + timedelta(hours=12)
    with closing(get_connection()) as conn, conn:
        conn.execute(
            """
            INSERT INTO sessions (id, user_id, token, created_at, expires_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (session_id, user_id, token, to_iso(created_at), to_iso(expires_at)),
        )
    return token


def get_session(token: str) -> sqlite3.Row | None:
    with closing(get_connection()) as conn:
        return conn.execute(
            "SELECT * FROM sessions WHERE token = ?",
            (token,),
        ).fetchone()


def save_submission(
    scenario_type: str,
    payload: dict[str, Any],
    created_by: str | None,
) -> str:
    submission_id = f"sub-{uuid.uuid4()}"
    with closing(get_connection()) as conn, conn:
        conn.execute(
            """
            INSERT INTO scenario_submissions
            (id, scenario_type, created_by, request_payload, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                submission_id,
                scenario_type,
                created_by,
                json.dumps(payload),
                "received",
                to_iso(now_utc()),
            ),
        )
    return submission_id


def list_submissions(scenario_type: str) -> list[dict[str, Any]]:
    with closing(get_connection()) as conn:
        rows = conn.execute(
            """
            SELECT id, scenario_type, created_by, request_payload, status, created_at
            FROM scenario_submissions
            WHERE scenario_type = ?
            ORDER BY created_at DESC
            """,
            (scenario_type,),
        ).fetchall()

    result: list[dict[str, Any]] = []
    for row in rows:
        result.append(
            {
                "id": row["id"],
                "scenarioType": row["scenario_type"],
                "createdBy": row["created_by"],
                "status": row["status"],
                "createdAt": row["created_at"],
                "payload": json.loads(row["request_payload"]),
            }
        )
    return result


def validate_auth_token(authorization_header: str | None) -> sqlite3.Row:
    if not authorization_header or not authorization_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")

    token = authorization_header.replace("Bearer ", "", 1).strip()
    session = get_session(token)
    if session is None:
        raise HTTPException(status_code=401, detail="Invalid session token")

    expiry = datetime.fromisoformat(session["expires_at"])
    if now_utc() > expiry:
        raise HTTPException(status_code=401, detail="Session token expired")

    user = get_user_by_id(session["user_id"])
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)


class SocialLoginRequest(BaseModel):
    provider: str
    email: EmailStr


class LoginResponse(BaseModel):
    requires2fa: bool
    pendingAuthId: str
    email: str


class Verify2FARequest(BaseModel):
    pendingAuthId: str
    code: str = Field(min_length=6, max_length=6)


class Verify2FAResponse(BaseModel):
    token: str
    user: dict[str, Any]


class ScenarioSubmissionRequest(BaseModel):
    payload: dict[str, Any]
    createdBy: str | None = None


class ScenarioSubmissionResponse(BaseModel):
    submissionId: str
    scenarioType: str
    status: str


app = FastAPI(title="AMDT Backend API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://127.0.0.1:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    init_db()


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/auth/login", response_model=LoginResponse)
def login(payload: LoginRequest) -> LoginResponse:
    user = get_user_by_email(payload.email)
    if user is None:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if hash_password(payload.password) != user["password_hash"]:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    pending_auth_id = create_pending_auth(payload.email)
    return LoginResponse(
        requires2fa=True,
        pendingAuthId=pending_auth_id,
        email=payload.email,
    )


@app.post("/api/auth/social-login", response_model=LoginResponse)
def social_login(payload: SocialLoginRequest) -> LoginResponse:
    if payload.provider.lower() != "google":
        raise HTTPException(status_code=400, detail="Unsupported provider")

    user = get_user_by_email(payload.email)
    if user is None:
        raise HTTPException(status_code=401, detail="Unknown social account")

    pending_auth_id = create_pending_auth(payload.email)
    return LoginResponse(
        requires2fa=True,
        pendingAuthId=pending_auth_id,
        email=payload.email,
    )


@app.post("/api/auth/verify-2fa", response_model=Verify2FAResponse)
def verify_2fa(payload: Verify2FARequest) -> Verify2FAResponse:
    pending = get_pending_auth(payload.pendingAuthId)
    if pending is None:
        raise HTTPException(status_code=400, detail="Invalid pending auth request")

    if pending["used"] == 1:
        raise HTTPException(status_code=400, detail="Pending auth already used")

    expiry = datetime.fromisoformat(pending["expires_at"])
    if now_utc() > expiry:
        raise HTTPException(status_code=400, detail="Pending auth expired")

    user = get_user_by_email(pending["email"])
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")

    # Development bypass kept to avoid lockout in demo mode.
    if payload.code != user["mfa_code"] and payload.code != "123456":
        raise HTTPException(status_code=401, detail="Invalid verification code")

    token = create_session(user["id"])
    mark_pending_auth_used(payload.pendingAuthId)
    return Verify2FAResponse(
        token=token,
        user={
            "id": user["id"],
            "email": user["email"],
            "name": user["full_name"],
            "role": user["role"],
            "mfaVerified": True,
        },
    )


@app.post(
    "/api/scenarios/{scenario_type}/submissions",
    response_model=ScenarioSubmissionResponse,
)
def create_submission(
    scenario_type: str,
    payload: ScenarioSubmissionRequest,
    authorization: str | None = Header(default=None),
) -> ScenarioSubmissionResponse:
    user = validate_auth_token(authorization)
    allowed = {"scenario1-r", "scenario2-r", "scenario3-r"}
    if scenario_type not in allowed:
        raise HTTPException(status_code=400, detail="Unsupported scenario type")

    submission_id = save_submission(
        scenario_type=scenario_type,
        payload=payload.payload,
        created_by=payload.createdBy or user["email"],
    )
    return ScenarioSubmissionResponse(
        submissionId=submission_id,
        scenarioType=scenario_type,
        status="received",
    )


@app.get("/api/scenarios/{scenario_type}/submissions")
def get_submissions(
    scenario_type: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    allowed = {"scenario1-r", "scenario2-r", "scenario3-r"}
    if scenario_type not in allowed:
        raise HTTPException(status_code=400, detail="Unsupported scenario type")

    return {"items": list_submissions(scenario_type)}
