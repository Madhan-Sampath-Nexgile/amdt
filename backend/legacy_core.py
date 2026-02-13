from __future__ import annotations

import hashlib
import json
import re
import sqlite3
import uuid
from contextlib import closing
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field, field_validator


BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "app.db"
DEMO_OTP_CODE = "123456"
RAG_DEFAULT_TOP_K = 5
RAG_MAX_TOP_K = 20


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def to_iso(dt: datetime) -> str:
    return dt.isoformat()


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def normalize_email(email: str) -> str:
    return email.strip().lower()


def validate_password_strength(password: str) -> None:
    if len(password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters long")
    if not any(ch.islower() for ch in password):
        raise HTTPException(status_code=400, detail="Password must contain at least one lowercase letter")
    if not any(ch.isupper() for ch in password):
        raise HTTPException(status_code=400, detail="Password must contain at least one uppercase letter")
    if not any(ch.isdigit() for ch in password):
        raise HTTPException(status_code=400, detail="Password must contain at least one number")
    special_chars = set("!@#$%^&*()-_=+[]{};:,.?/\\|~`")
    if not any(ch in special_chars for ch in password):
        raise HTTPException(status_code=400, detail="Password must contain at least one special character")


def generate_six_digit_code() -> str:
    # Demo code is fixed so QA can run end-to-end without email/SMS infrastructure.
    return DEMO_OTP_CODE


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
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS password_reset_requests (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL,
                code TEXT NOT NULL,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                verified INTEGER NOT NULL DEFAULT 0,
                used INTEGER NOT NULL DEFAULT 0
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS scenario1_workflows (
                id TEXT PRIMARY KEY,
                created_by TEXT NOT NULL,
                status TEXT NOT NULL,
                current_phase TEXT NOT NULL,
                scenario_input TEXT NOT NULL,
                state_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS scenario2_workflows (
                id TEXT PRIMARY KEY,
                created_by TEXT NOT NULL,
                status TEXT NOT NULL,
                current_screen INTEGER NOT NULL,
                request_payload TEXT NOT NULL,
                state_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS scenario3_workflows (
                id TEXT PRIMARY KEY,
                created_by TEXT NOT NULL,
                status TEXT NOT NULL,
                current_phase TEXT NOT NULL,
                request_payload TEXT NOT NULL,
                state_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS rag_documents (
                id TEXT PRIMARY KEY,
                created_by TEXT NOT NULL,
                title TEXT NOT NULL,
                source TEXT,
                scenario_type TEXT,
                workflow_id TEXT,
                content TEXT NOT NULL,
                metadata_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS rag_chunks (
                id TEXT PRIMARY KEY,
                document_id TEXT NOT NULL,
                chunk_index INTEGER NOT NULL,
                chunk_text TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute("CREATE INDEX IF NOT EXISTS idx_rag_chunks_document_id ON rag_chunks(document_id)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_rag_documents_scenario ON rag_documents(scenario_type)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_rag_documents_workflow ON rag_documents(workflow_id)")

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

        seed_rag_docs = [
            {
                "id": "rag-seed-iec62443",
                "title": "IEC 62443 Control Notes",
                "source": "seed:iec62443",
                "scenario_type": "scenario3-r",
                "content": (
                    "IEC 62443 guidance emphasizes secure development lifecycle, account management, "
                    "patch governance, and defense-in-depth for industrial control systems."
                ),
            },
            {
                "id": "rag-seed-rollback",
                "title": "Rollback and Validation SOP",
                "source": "seed:rollback-sop",
                "scenario_type": "scenario1-r",
                "content": (
                    "Before deployment, capture full backup snapshots, validate rollback path, and "
                    "test restoration procedure to reduce operational recovery risk."
                ),
            },
        ]
        for doc in seed_rag_docs:
            conn.execute(
                """
                INSERT OR IGNORE INTO rag_documents
                (id, created_by, title, source, scenario_type, workflow_id, content, metadata_json, created_at)
                VALUES (?, ?, ?, ?, ?, NULL, ?, '{}', ?)
                """,
                (
                    doc["id"],
                    "system@amdt.local",
                    doc["title"],
                    doc["source"],
                    doc["scenario_type"],
                    doc["content"],
                    to_iso(now_utc()),
                ),
            )
            conn.execute(
                """
                INSERT OR IGNORE INTO rag_chunks
                (id, document_id, chunk_index, chunk_text, created_at)
                VALUES (?, ?, 0, ?, ?)
                """,
                (f"chk-{doc['id']}-0", doc["id"], doc["content"], to_iso(now_utc())),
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


def invalidate_pending_auths(email: str) -> None:
    with closing(get_connection()) as conn, conn:
        conn.execute(
            """
            UPDATE pending_auths
            SET used = 1
            WHERE email = ? AND used = 0
            """,
            (email,),
        )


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


def delete_session(token: str) -> None:
    with closing(get_connection()) as conn, conn:
        conn.execute(
            "DELETE FROM sessions WHERE token = ?",
            (token,),
        )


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


def _tokenize_for_rag(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())


def _chunk_text_for_rag(text: str, max_chars: int = 900, overlap_chars: int = 150) -> list[str]:
    normalized = " ".join(text.split())
    if not normalized:
        return []
    chunks: list[str] = []
    start = 0
    length = len(normalized)
    while start < length:
        end = min(length, start + max_chars)
        if end < length:
            split = normalized.rfind(" ", start, end)
            if split > start + 100:
                end = split
        chunk = normalized[start:end].strip()
        if chunk:
            chunks.append(chunk)
        if end >= length:
            break
        start = max(0, end - overlap_chars)
    return chunks


def _score_rag_chunk(query_terms: set[str], query_text: str, chunk_text: str) -> float:
    chunk_terms_list = _tokenize_for_rag(chunk_text)
    if not chunk_terms_list:
        return 0.0
    chunk_terms = set(chunk_terms_list)
    overlap = len(query_terms.intersection(chunk_terms))
    term_frequency_hits = sum(1 for term in chunk_terms_list if term in query_terms)
    coverage = overlap / max(len(query_terms), 1)
    density = term_frequency_hits / max(len(chunk_terms_list), 1)
    phrase_hit = 1.0 if query_text.lower() in chunk_text.lower() else 0.0
    return (0.6 * coverage) + (0.3 * density) + (0.1 * phrase_hit)


def _query_rag_chunks(
    *,
    query: str,
    top_k: int = RAG_DEFAULT_TOP_K,
    scenario_type: str | None = None,
    workflow_id: str | None = None,
) -> list[dict[str, Any]]:
    init_db()
    query_terms = set(_tokenize_for_rag(query))
    if not query_terms:
        return []
    safe_top_k = max(1, min(top_k, RAG_MAX_TOP_K))

    with closing(get_connection()) as conn:
        rows = conn.execute(
            """
            SELECT
                rc.id AS chunk_id,
                rc.chunk_index AS chunk_index,
                rc.chunk_text AS chunk_text,
                rd.id AS document_id,
                rd.title AS title,
                rd.source AS source,
                rd.scenario_type AS scenario_type,
                rd.workflow_id AS workflow_id,
                rd.created_at AS created_at
            FROM rag_chunks rc
            JOIN rag_documents rd ON rd.id = rc.document_id
            WHERE (? IS NULL OR rd.scenario_type = ? OR rd.scenario_type IS NULL)
              AND (? IS NULL OR rd.workflow_id = ? OR rd.workflow_id IS NULL)
            ORDER BY rd.created_at DESC, rc.chunk_index ASC
            LIMIT 1500
            """,
            (scenario_type, scenario_type, workflow_id, workflow_id),
        ).fetchall()

    scored: list[dict[str, Any]] = []
    for row in rows:
        score = _score_rag_chunk(query_terms, query, row["chunk_text"])
        if score <= 0:
            continue
        scored.append(
            {
                "score": round(score, 4),
                "chunkId": row["chunk_id"],
                "chunkIndex": row["chunk_index"],
                "chunkText": row["chunk_text"],
                "documentId": row["document_id"],
                "title": row["title"],
                "source": row["source"],
                "scenarioType": row["scenario_type"],
                "workflowId": row["workflow_id"],
                "createdAt": row["created_at"],
            }
        )
    scored.sort(key=lambda item: item["score"], reverse=True)
    return scored[:safe_top_k]


def _store_rag_document(
    *,
    created_by: str,
    title: str,
    content: str,
    source: str | None = None,
    scenario_type: str | None = None,
    workflow_id: str | None = None,
    metadata: dict[str, Any] | None = None,
) -> tuple[str, int]:
    init_db()
    document_id = f"doc-{uuid.uuid4()}"
    created_at = to_iso(now_utc())
    chunks = _chunk_text_for_rag(content)
    if not chunks:
        raise HTTPException(status_code=400, detail="Document content is empty after normalization")

    with closing(get_connection()) as conn, conn:
        conn.execute(
            """
            INSERT INTO rag_documents
            (id, created_by, title, source, scenario_type, workflow_id, content, metadata_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                document_id,
                created_by,
                title.strip(),
                source.strip() if source else None,
                scenario_type,
                workflow_id,
                content,
                json.dumps(metadata or {}),
                created_at,
            ),
        )
        for index, chunk in enumerate(chunks):
            conn.execute(
                """
                INSERT INTO rag_chunks
                (id, document_id, chunk_index, chunk_text, created_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (f"chk-{uuid.uuid4()}", document_id, index, chunk, created_at),
            )

    return document_id, len(chunks)


def _list_rag_documents(
    *,
    created_by: str | None = None,
    scenario_type: str | None = None,
    workflow_id: str | None = None,
) -> list[dict[str, Any]]:
    init_db()
    query = """
        SELECT id, created_by, title, source, scenario_type, workflow_id, metadata_json, created_at
        FROM rag_documents
        WHERE 1=1
    """
    params: list[Any] = []
    if created_by:
        query += " AND created_by = ?"
        params.append(created_by)
    if scenario_type:
        query += " AND (scenario_type = ? OR scenario_type IS NULL)"
        params.append(scenario_type)
    if workflow_id:
        query += " AND (workflow_id = ? OR workflow_id IS NULL)"
        params.append(workflow_id)
    query += " ORDER BY created_at DESC LIMIT 200"

    with closing(get_connection()) as conn:
        rows = conn.execute(query, tuple(params)).fetchall()
    return [
        {
            "id": row["id"],
            "createdBy": row["created_by"],
            "title": row["title"],
            "source": row["source"],
            "scenarioType": row["scenario_type"],
            "workflowId": row["workflow_id"],
            "metadata": json.loads(row["metadata_json"]),
            "createdAt": row["created_at"],
        }
        for row in rows
    ]


def _format_rag_references(matches: list[dict[str, Any]]) -> str:
    if not matches:
        return ""
    refs: list[str] = []
    for item in matches[:3]:
        refs.append(f"{item['title']} (score {item['score']})")
    return "; ".join(refs)


def _default_scenario1_demo_options() -> list[dict[str, Any]]:
    return [
        {
            "id": "accepted-1",
            "name": "PLC Memory Leak - Critical Recovery",
            "status": "APPROVED",
            "outcomeType": "ACCEPTED",
            "data": {
                "crisisType": "MEMORY_LEAK",
                "severity": "CRITICAL",
                "deviceName": "PLC-LINE-03",
                "maxDowntime": 15,
                "maxBudget": 50000,
            },
        },
        {
            "id": "accepted-2",
            "name": "Configuration Drift - Standard Fix",
            "status": "APPROVED",
            "outcomeType": "ACCEPTED",
            "data": {
                "crisisType": "CONFIGURATION_DRIFT",
                "severity": "MEDIUM",
                "deviceName": "SCADA-MAIN",
                "maxDowntime": 10,
                "maxBudget": 25000,
            },
        },
        {
            "id": "rejected-1",
            "name": "Unauthorized Access - High Risk",
            "status": "REJECTED",
            "outcomeType": "REJECTED",
            "data": {
                "crisisType": "UNAUTHORIZED_CHANGE",
                "severity": "CRITICAL",
                "deviceName": "SEC-GATEWAY-01",
                "maxDowntime": 5,
                "maxBudget": 100000,
            },
        },
        {
            "id": "mixed-1",
            "name": "Communication Failure - Partial Success",
            "status": "PARTIAL",
            "outcomeType": "MIXED",
            "data": {
                "crisisType": "COMMUNICATION_FAILURE",
                "severity": "HIGH",
                "deviceName": "NET-SWITCH-02",
                "maxDowntime": 20,
                "maxBudget": 40000,
            },
        },
        {
            "id": "intervention-1",
            "name": "Performance Degradation - Manual Override",
            "status": "PENDING",
            "outcomeType": "HUMAN_INTERVENTION",
            "data": {
                "crisisType": "PERFORMANCE_DEGRADATION",
                "severity": "HIGH",
                "deviceName": "APP-SERVER-03",
                "maxDowntime": 25,
                "maxBudget": 60000,
            },
        },
    ]


def _default_scenario1_state(workflow_id: str, scenario_input: dict[str, Any], created_by: str) -> dict[str, Any]:
    now = now_utc()
    agents = [
        {"id": "MASTER_ORCHESTRATOR", "name": "ARIA - Master Orchestrator", "role": "MASTER_ORCHESTRATOR", "state": "DORMANT", "toolCalls": [], "messages": [], "metrics": {"toolCallsCount": 0, "messagesExchanged": 0, "tasksCompleted": 0}},
        {"id": "ANOMALY_SENTINEL", "name": "SENTINEL - Anomaly Detector", "role": "ANOMALY_SENTINEL", "state": "DORMANT", "toolCalls": [], "messages": [], "metrics": {"toolCallsCount": 0, "messagesExchanged": 0, "tasksCompleted": 0}},
        {"id": "FORENSIC_INVESTIGATOR", "name": "SHERLOCK - Forensic Analyst", "role": "FORENSIC_INVESTIGATOR", "state": "DORMANT", "toolCalls": [], "messages": [], "metrics": {"toolCallsCount": 0, "messagesExchanged": 0, "tasksCompleted": 0}},
        {"id": "RECOVERY_STRATEGIST", "name": "ATHENA - Recovery Strategist", "role": "RECOVERY_STRATEGIST", "state": "DORMANT", "toolCalls": [], "messages": [], "metrics": {"toolCallsCount": 0, "messagesExchanged": 0, "tasksCompleted": 0}},
        {"id": "DEPENDENCY_MAPPER", "name": "NEXUS - Dependency Mapper", "role": "DEPENDENCY_MAPPER", "state": "DORMANT", "toolCalls": [], "messages": [], "metrics": {"toolCallsCount": 0, "messagesExchanged": 0, "tasksCompleted": 0}},
        {"id": "COMPLIANCE_GUARDIAN", "name": "GUARDIAN - Compliance Officer", "role": "COMPLIANCE_GUARDIAN", "state": "DORMANT", "toolCalls": [], "messages": [], "metrics": {"toolCallsCount": 0, "messagesExchanged": 0, "tasksCompleted": 0}},
        {"id": "EXECUTION_CONTROLLER", "name": "EXECUTOR - Recovery Controller", "role": "EXECUTION_CONTROLLER", "state": "DORMANT", "toolCalls": [], "messages": [], "metrics": {"toolCallsCount": 0, "messagesExchanged": 0, "tasksCompleted": 0}},
        {"id": "VALIDATION_AUDITOR", "name": "VERITAS - Validation Auditor", "role": "VALIDATION_AUDITOR", "state": "DORMANT", "toolCalls": [], "messages": [], "metrics": {"toolCallsCount": 0, "messagesExchanged": 0, "tasksCompleted": 0}},
    ]

    phases = [
        {"phase": "AGENT_INITIALIZATION", "name": "Agent Initialization", "status": "PENDING", "progress": 0},
        {"phase": "CRISIS_ANALYSIS", "name": "Crisis Analysis", "status": "PENDING", "progress": 0},
        {"phase": "STRATEGY_GENERATION", "name": "Strategy Generation", "status": "PENDING", "progress": 0},
        {"phase": "HUMAN_APPROVAL", "name": "Human Approval", "status": "PENDING", "progress": 0},
        {"phase": "RECOVERY_EXECUTION", "name": "Recovery Execution", "status": "PENDING", "progress": 0},
        {"phase": "VALIDATION_TESTING", "name": "Validation Testing", "status": "PENDING", "progress": 0},
        {"phase": "OUTPUT_GENERATION", "name": "Output Generation", "status": "PENDING", "progress": 0},
    ]

    decision = {
        "id": f"dec-{uuid.uuid4()}",
        "title": "Select Recovery Strategy",
        "description": "AI generated ranked recovery options based on risk, cost, and time.",
        "selectedOption": None,
        "options": [
            {"id": "opt-a", "name": "Full Restore", "successProbability": 98, "estimatedDowntimeMinutes": 6, "estimatedCost": 12000, "riskLevel": "LOW"},
            {"id": "opt-b", "name": "Parameter Reset", "successProbability": 85, "estimatedDowntimeMinutes": 3, "estimatedCost": 6000, "riskLevel": "MEDIUM"},
            {"id": "opt-c", "name": "Manual Intervention", "successProbability": 70, "estimatedDowntimeMinutes": 67, "estimatedCost": 135000, "riskLevel": "HIGH"},
        ],
    }

    approval_request = {
        "id": f"apr-{uuid.uuid4()}",
        "decisionId": decision["id"],
        "status": "PENDING",
        "requiredApprovals": 1,
        "currentApprovals": [],
        "deadline": to_iso(now + timedelta(minutes=15)),
    }

    recovery_plan = {
        "id": f"plan-{uuid.uuid4()}",
        "title": "AI Recommended Recovery Plan",
        "status": "PENDING_APPROVAL",
        "steps": [
            {"id": "step-1", "name": "Backup current state", "status": "PENDING", "progress": 0},
            {"id": "step-2", "name": "Restore configuration", "status": "PENDING", "progress": 0},
            {"id": "step-3", "name": "Restart services", "status": "PENDING", "progress": 0},
            {"id": "step-4", "name": "Validate communications", "status": "PENDING", "progress": 0},
            {"id": "step-5", "name": "Safety verification", "status": "PENDING", "progress": 0},
        ],
        "checkpoints": [
            {"id": "cp-1", "name": "Pre-execution snapshot", "status": "PENDING"},
            {"id": "cp-2", "name": "Post-restore validation", "status": "PENDING"},
            {"id": "cp-3", "name": "Production readiness", "status": "PENDING"},
        ],
    }

    timeline = [
        {
            "id": f"evt-{uuid.uuid4()}",
            "timestamp": to_iso(now),
            "type": "WORKFLOW_STARTED",
            "category": "SYSTEM",
            "title": "Agentic Workflow Initiated",
            "description": f"Scenario created for {scenario_input.get('affectedSystem', {}).get('deviceName', 'target system')}",
            "actor": "System",
            "actorType": "SYSTEM",
            "severity": "INFO",
        }
    ]

    return {
        "workflow": {
            "id": workflow_id,
            "status": "INITIALIZING",
            "currentPhase": "AGENT_INITIALIZATION",
            "createdAt": to_iso(now),
            "updatedAt": to_iso(now),
            "createdBy": created_by,
        },
        "scenarioInput": scenario_input,
        "uiState": {
            "currentScreen": "ORCHESTRA",
            "selectedAgent": None,
            "selectedDecision": decision["id"],
            "playbackSpeed": 1,
        },
        "agents": agents,
        "phases": phases,
        "decision": decision,
        "approvalRequest": approval_request,
        "recoveryPlan": recovery_plan,
        "timeline": timeline,
        "copilot": {
            "id": "copilot-001",
            "name": "NEXGILE Intelligence",
            "status": "IDLE",
            "conversationHistory": [
                {
                    "id": f"msg-{uuid.uuid4()}",
                    "role": "COPILOT",
                    "content": "Workflow initialized. I can help with next steps, risks, and approvals.",
                    "timestamp": to_iso(now),
                    "messageType": "RESPONSE",
                    "confidence": 100,
                }
            ],
            "suggestions": [],
            "proactiveMode": True,
        },
        "communications": [],
        "predictions": [
            {"id": "ins-001", "title": "Memory pressure risk", "confidence": 92, "status": "ACTIVE", "impact": "HIGH"},
            {"id": "ins-002", "title": "Communication instability", "confidence": 84, "status": "ACTIVE", "impact": "MEDIUM"},
        ],
        "anomalies": [
            {"id": "anom-001", "deviceId": "PLC-LINE-03", "severity": "HIGH", "description": "Memory utilization rising above baseline", "score": 0.94},
        ],
        "autonomousMode": {
            "enabled": False,
            "confidenceThreshold": 90,
            "maxAutonomousActions": 3,
            "currentSession": {"actionsTaken": []},
        },
        "selfHealing": {
            "status": "ACTIVE",
            "capabilities": [
                {"id": "cap-001", "name": "Memory Leak Remediation", "riskLevel": "LOW"},
                {"id": "cap-002", "name": "Communication Recovery", "riskLevel": "LOW"},
                {"id": "cap-003", "name": "Configuration Rollback", "riskLevel": "MEDIUM"},
            ],
            "activeRemediations": [],
            "metrics": {
                "totalRemediations": 156,
                "successfulRemediations": 147,
                "failedRemediations": 9,
                "avgRecoveryTime": 52,
            },
            "learningHistory": [],
        },
        "digitalTwins": [
            {"id": "dt-001", "name": "PLC-LINE-03 Twin", "status": "SYNCED", "healthScore": 98},
            {"id": "dt-002", "name": "SCADA-MAIN Twin", "status": "SYNCED", "healthScore": 99},
        ],
        "knowledgeBase": {
            "id": "kb-001",
            "name": "NEXGILE Knowledge Repository",
            "entries": [
                {"id": "kb-1", "category": "PROCEDURE", "title": "PLC Recovery SOP"},
                {"id": "kb-2", "category": "BEST_PRACTICE", "title": "Change Management Workflow"},
            ],
        },
        "output": None,
    }


def _scenario1_create_workflow(*, scenario_input: dict[str, Any], created_by: str) -> dict[str, Any]:
    workflow_id = f"s1wf-{uuid.uuid4()}"
    current_time = to_iso(now_utc())
    state = _default_scenario1_state(workflow_id, scenario_input, created_by)
    with closing(get_connection()) as conn, conn:
        conn.execute(
            """
            INSERT INTO scenario1_workflows
            (id, created_by, status, current_phase, scenario_input, state_json, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                workflow_id,
                created_by,
                state["workflow"]["status"],
                state["workflow"]["currentPhase"],
                json.dumps(scenario_input),
                json.dumps(state),
                current_time,
                current_time,
            ),
        )
    return state


def _scenario1_list_workflows(created_by: str | None = None) -> list[dict[str, Any]]:
    query = """
        SELECT id, created_by, status, current_phase, scenario_input, created_at, updated_at
        FROM scenario1_workflows
    """
    params: tuple[Any, ...] = ()
    if created_by:
        query += " WHERE created_by = ?"
        params = (created_by,)
    query += " ORDER BY created_at DESC"

    with closing(get_connection()) as conn:
        rows = conn.execute(query, params).fetchall()

    items: list[dict[str, Any]] = []
    for row in rows:
        scenario_input = json.loads(row["scenario_input"])
        items.append(
            {
                "id": row["id"],
                "createdBy": row["created_by"],
                "status": row["status"],
                "currentPhase": row["current_phase"],
                "scenarioName": scenario_input.get("name"),
                "createdAt": row["created_at"],
                "updatedAt": row["updated_at"],
            }
        )
    return items


def _scenario1_get_workflow_state(workflow_id: str) -> dict[str, Any]:
    with closing(get_connection()) as conn:
        row = conn.execute(
            "SELECT state_json FROM scenario1_workflows WHERE id = ?",
            (workflow_id,),
        ).fetchone()

    if row is None:
        raise HTTPException(status_code=404, detail="Scenario1 workflow not found")
    return json.loads(row["state_json"])


def _scenario1_save_workflow_state(workflow_id: str, state: dict[str, Any]) -> dict[str, Any]:
    state["workflow"]["updatedAt"] = to_iso(now_utc())
    with closing(get_connection()) as conn, conn:
        updated = conn.execute(
            """
            UPDATE scenario1_workflows
            SET status = ?, current_phase = ?, state_json = ?, updated_at = ?
            WHERE id = ?
            """,
            (
                state["workflow"]["status"],
                state["workflow"]["currentPhase"],
                json.dumps(state),
                state["workflow"]["updatedAt"],
                workflow_id,
            ),
        ).rowcount

    if updated == 0:
        raise HTTPException(status_code=404, detail="Scenario1 workflow not found")
    return state


def _scenario1_add_timeline_event(state: dict[str, Any], *, event_type: str, category: str, title: str, description: str, actor: str, actor_type: str, severity: str) -> None:
    state["timeline"].append(
        {
            "id": f"evt-{uuid.uuid4()}",
            "timestamp": to_iso(now_utc()),
            "type": event_type,
            "category": category,
            "title": title,
            "description": description,
            "actor": actor,
            "actorType": actor_type,
            "severity": severity,
        }
    )


def _scenario1_generate_output(state: dict[str, Any]) -> dict[str, Any]:
    now = to_iso(now_utc())
    return {
        "outcome": "SUCCESS",
        "summary": {
            "incidentResolved": True,
            "estimatedDowntimeMinutes": 4.2,
            "costAvoided": 127500,
            "complianceScore": 97.2,
        },
        "recommendations": [
            {"id": "rec-1", "priority": "CRITICAL", "title": "Implement role-based access control"},
            {"id": "rec-2", "priority": "HIGH", "title": "Enforce change-ticket validation"},
        ],
        "artifacts": [
            {"id": "art-1", "type": "REPORT", "name": "Executive Summary", "format": "PDF", "size": 245000, "generatedAt": now},
            {"id": "art-2", "type": "AUDIT_TRAIL", "name": "Audit Trail", "format": "XML", "size": 89000, "generatedAt": now},
        ],
        "generatedAt": now,
    }


def _default_scenario2_demo_options() -> list[dict[str, Any]]:
    return [
        {
            "id": "accepted-routine",
            "name": "Routine Parameter Change - Standard Approval",
            "status": "Approved",
            "outcomeType": "approved",
            "data": {"equipmentId": "PLC-LINE-02", "changeType": "parameter_modification", "priority": "low"},
        },
        {
            "id": "rejected-high-risk",
            "name": "Critical System Change - Insufficient Documentation",
            "status": "Rejected",
            "outcomeType": "rejected",
            "data": {"equipmentId": "REACTOR-01", "changeType": "software_update", "priority": "critical"},
        },
        {
            "id": "mixed-outcomes",
            "name": "Multi-Line Configuration - Partial Approval",
            "status": "Mixed",
            "outcomeType": "mixed",
            "data": {"equipmentId": "PLC-LINE-03", "changeType": "configuration", "priority": "high"},
        },
        {
            "id": "human-intervention",
            "name": "Novel Process Change - Expert Review Required",
            "status": "Human Review",
            "outcomeType": "pending",
            "data": {"equipmentId": "AUTOCLAVE-05", "changeType": "parameter_modification", "priority": "high"},
        },
    ]


def _default_scenario2_state(workflow_id: str, change_request: dict[str, Any], created_by: str) -> dict[str, Any]:
    now = now_utc()
    steps = [
        {"id": "step-1", "order": 1, "agentId": "agent-orchestrator", "agentName": "Orchestrator", "action": "Initialize workflow and assign tasks", "status": "pending"},
        {"id": "step-2", "order": 2, "agentId": "agent-change_analyzer", "agentName": "Change Analyzer", "action": "Analyze change parameters and impact", "status": "pending"},
        {"id": "step-3", "order": 3, "agentId": "agent-regulatory_expert", "agentName": "Regulatory Expert", "action": "Identify applicable regulations", "status": "pending"},
        {"id": "step-4", "order": 4, "agentId": "agent-risk_assessor", "agentName": "Risk Assessor", "action": "Perform FMEA risk analysis", "status": "pending"},
        {"id": "step-5", "order": 5, "agentId": "agent-document_generator", "agentName": "Document Generator", "action": "Generate compliance documents", "status": "pending"},
        {"id": "step-6", "order": 6, "agentId": "agent-compliance_validator", "agentName": "Compliance Validator", "action": "Validate against requirements", "status": "pending"},
        {"id": "step-7", "order": 7, "agentId": "agent-quality_reviewer", "agentName": "Quality Reviewer", "action": "Final quality review", "status": "pending"},
    ]

    return {
        "workflow": {
            "id": workflow_id,
            "status": "ready",
            "currentScreen": 1,
            "totalScreens": 7,
            "createdBy": created_by,
            "createdAt": to_iso(now),
            "updatedAt": to_iso(now),
        },
        "changeRequest": change_request,
        "isProcessing": False,
        "agents": [
            {"id": "agent-orchestrator", "name": "Orchestrator Agent", "status": "idle", "progress": 0, "tokensUsed": 0},
            {"id": "agent-change_analyzer", "name": "Change Analyzer", "status": "idle", "progress": 0, "tokensUsed": 0},
            {"id": "agent-regulatory_expert", "name": "Regulatory Expert", "status": "idle", "progress": 0, "tokensUsed": 0},
            {"id": "agent-risk_assessor", "name": "Risk Assessor", "status": "idle", "progress": 0, "tokensUsed": 0},
            {"id": "agent-document_generator", "name": "Document Generator", "status": "idle", "progress": 0, "tokensUsed": 0},
            {"id": "agent-compliance_validator", "name": "Compliance Validator", "status": "idle", "progress": 0, "tokensUsed": 0},
            {"id": "agent-quality_reviewer", "name": "Quality Reviewer", "status": "idle", "progress": 0, "tokensUsed": 0},
        ],
        "orchestrationPlan": {
            "id": f"plan-{uuid.uuid4()}",
            "name": "Compliance Documentation Generation",
            "status": "pending",
            "currentStep": 0,
            "steps": steps,
            "startTime": None,
            "estimatedDuration": 210000,
        },
        "messages": [],
        "toolCalls": [],
        "agentCommunications": [],
        "documents": [],
        "complianceChecks": [],
        "riskAssessment": None,
        "approvalWorkflow": {
            "id": f"apr-{uuid.uuid4()}",
            "status": "pending",
            "currentStepIndex": 0,
            "steps": [
                {"id": "ap-1", "name": "Technical Review", "approverRole": "Engineering Lead", "status": "pending"},
                {"id": "ap-2", "name": "Quality Review", "approverRole": "QA Manager", "status": "pending"},
                {"id": "ap-3", "name": "Compliance Approval", "approverRole": "Compliance Officer", "status": "pending"},
            ],
        },
        "auditTrail": [],
        "timeline": [],
        "metrics": {
            "totalChangesProcessed": 1247,
            "documentsGenerated": 0,
            "averageProcessingTime": 18.5,
            "complianceRate": 98.7,
            "firstPassApprovalRate": 94.2,
            "totalTokensUsed": 0,
            "estimatedLLMCost": 0,
        },
        "ragQueries": [],
        "knowledgeGraph": [],
        "enhancedResults": None,
        "predictiveInsights": [],
        "supplyChainImpact": None,
        "environmentalData": [],
    }


def _scenario2_create_workflow(*, change_request: dict[str, Any], created_by: str) -> dict[str, Any]:
    workflow_id = f"s2wf-{uuid.uuid4()}"
    current_time = to_iso(now_utc())
    state = _default_scenario2_state(workflow_id, change_request, created_by)
    with closing(get_connection()) as conn, conn:
        conn.execute(
            """
            INSERT INTO scenario2_workflows
            (id, created_by, status, current_screen, request_payload, state_json, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                workflow_id,
                created_by,
                state["workflow"]["status"],
                state["workflow"]["currentScreen"],
                json.dumps(change_request),
                json.dumps(state),
                current_time,
                current_time,
            ),
        )
    return state


def _scenario2_get_workflow_state(workflow_id: str) -> dict[str, Any]:
    with closing(get_connection()) as conn:
        row = conn.execute(
            "SELECT state_json FROM scenario2_workflows WHERE id = ?",
            (workflow_id,),
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Scenario2 workflow not found")
    return json.loads(row["state_json"])


def _scenario2_save_workflow_state(workflow_id: str, state: dict[str, Any]) -> dict[str, Any]:
    state["workflow"]["updatedAt"] = to_iso(now_utc())
    with closing(get_connection()) as conn, conn:
        updated = conn.execute(
            """
            UPDATE scenario2_workflows
            SET status = ?, current_screen = ?, state_json = ?, updated_at = ?
            WHERE id = ?
            """,
            (
                state["workflow"]["status"],
                state["workflow"]["currentScreen"],
                json.dumps(state),
                state["workflow"]["updatedAt"],
                workflow_id,
            ),
        ).rowcount
    if updated == 0:
        raise HTTPException(status_code=404, detail="Scenario2 workflow not found")
    return state


def _scenario2_list_workflows(created_by: str | None = None) -> list[dict[str, Any]]:
    query = "SELECT id, created_by, status, current_screen, request_payload, created_at, updated_at FROM scenario2_workflows"
    params: tuple[Any, ...] = ()
    if created_by:
        query += " WHERE created_by = ?"
        params = (created_by,)
    query += " ORDER BY created_at DESC"
    with closing(get_connection()) as conn:
        rows = conn.execute(query, params).fetchall()
    items: list[dict[str, Any]] = []
    for row in rows:
        payload = json.loads(row["request_payload"])
        items.append(
            {
                "id": row["id"],
                "createdBy": row["created_by"],
                "status": row["status"],
                "currentScreen": row["current_screen"],
                "title": payload.get("title"),
                "createdAt": row["created_at"],
                "updatedAt": row["updated_at"],
            }
        )
    return items


def _default_scenario3_demo_options() -> list[dict[str, Any]]:
    return [
        {
            "id": "approved-critical-1",
            "name": "Critical Security Patch - Approved",
            "outcomeType": "approved",
            "data": {"targetDeviceId": "PLC-001", "changeType": "security_patch", "priority": "critical"},
        },
        {
            "id": "rejected-high-risk-1",
            "name": "Firmware Upgrade - Rejected",
            "outcomeType": "rejected",
            "data": {"targetDeviceId": "SCADA-001", "changeType": "firmware_update", "priority": "high"},
        },
        {
            "id": "mixed-medium-risk-1",
            "name": "Configuration Change - Mixed Outcome",
            "outcomeType": "mixed",
            "data": {"targetDeviceId": "GW-001", "changeType": "configuration_change", "priority": "medium"},
        },
        {
            "id": "pending-human-review-1",
            "name": "HMI Software Update - Human Review Required",
            "outcomeType": "pending",
            "data": {"targetDeviceId": "HMI-OP-07", "changeType": "software_update", "priority": "medium"},
        },
    ]


def _default_scenario3_state(workflow_id: str, change_request: dict[str, Any], created_by: str) -> dict[str, Any]:
    now = now_utc()
    agent_ids = [
        "orchestrator",
        "dependency-analyzer",
        "security-scanner",
        "compliance-checker",
        "risk-assessor",
        "performance-predictor",
        "digital-twin-simulator",
        "supply-chain-analyzer",
        "sustainability-assessor",
        "test-generator",
        "deployment-planner",
    ]
    phases = [
        {"id": "initialization", "name": "Initialization", "status": "pending", "progress": 0},
        {"id": "discovery", "name": "Discovery", "status": "pending", "progress": 0},
        {"id": "analysis", "name": "Deep Analysis", "status": "pending", "progress": 0},
        {"id": "advanced-intelligence", "name": "Advanced Intelligence", "status": "pending", "progress": 0},
        {"id": "planning", "name": "Planning", "status": "pending", "progress": 0},
        {"id": "synthesis", "name": "Synthesis", "status": "pending", "progress": 0},
    ]

    agents: list[dict[str, Any]] = []
    for agent_id in agent_ids:
        agents.append({"agentId": agent_id, "state": "idle", "progress": 0, "findings": [], "messages": []})

    return {
        "workflow": {
            "id": workflow_id,
            "status": "initializing",
            "currentPhase": "initialization",
            "createdBy": created_by,
            "createdAt": to_iso(now),
            "updatedAt": to_iso(now),
            "stepCounter": 0,
        },
        "changeRequest": change_request,
        "phases": phases,
        "agents": agents,
        "thoughts": [],
        "toolCalls": [],
        "findings": [],
        "messages": [],
        "rag": {
            "lastQuery": None,
            "lastRetrievedAt": None,
            "lastContext": [],
        },
        "finalReport": None,
    }


def _scenario3_create_workflow(*, change_request: dict[str, Any], created_by: str) -> dict[str, Any]:
    workflow_id = f"s3wf-{uuid.uuid4()}"
    current_time = to_iso(now_utc())
    state = _default_scenario3_state(workflow_id, change_request, created_by)
    with closing(get_connection()) as conn, conn:
        conn.execute(
            """
            INSERT INTO scenario3_workflows
            (id, created_by, status, current_phase, request_payload, state_json, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                workflow_id,
                created_by,
                state["workflow"]["status"],
                state["workflow"]["currentPhase"],
                json.dumps(change_request),
                json.dumps(state),
                current_time,
                current_time,
            ),
        )
    return state


def _scenario3_get_workflow_state(workflow_id: str) -> dict[str, Any]:
    with closing(get_connection()) as conn:
        row = conn.execute(
            "SELECT state_json FROM scenario3_workflows WHERE id = ?",
            (workflow_id,),
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Scenario3 workflow not found")
    return json.loads(row["state_json"])


def _scenario3_save_workflow_state(workflow_id: str, state: dict[str, Any]) -> dict[str, Any]:
    state["workflow"]["updatedAt"] = to_iso(now_utc())
    with closing(get_connection()) as conn, conn:
        updated = conn.execute(
            """
            UPDATE scenario3_workflows
            SET status = ?, current_phase = ?, state_json = ?, updated_at = ?
            WHERE id = ?
            """,
            (
                state["workflow"]["status"],
                state["workflow"]["currentPhase"],
                json.dumps(state),
                state["workflow"]["updatedAt"],
                workflow_id,
            ),
        ).rowcount
    if updated == 0:
        raise HTTPException(status_code=404, detail="Scenario3 workflow not found")
    return state


def _scenario3_list_workflows(created_by: str | None = None) -> list[dict[str, Any]]:
    query = "SELECT id, created_by, status, current_phase, request_payload, created_at, updated_at FROM scenario3_workflows"
    params: tuple[Any, ...] = ()
    if created_by:
        query += " WHERE created_by = ?"
        params = (created_by,)
    query += " ORDER BY created_at DESC"
    with closing(get_connection()) as conn:
        rows = conn.execute(query, params).fetchall()
    items: list[dict[str, Any]] = []
    for row in rows:
        payload = json.loads(row["request_payload"])
        items.append(
            {
                "id": row["id"],
                "createdBy": row["created_by"],
                "status": row["status"],
                "currentPhase": row["current_phase"],
                "title": payload.get("title"),
                "createdAt": row["created_at"],
                "updatedAt": row["updated_at"],
            }
        )
    return items


def _scenario3_generate_report(state: dict[str, Any]) -> dict[str, Any]:
    now = to_iso(now_utc())
    change_request = state.get("changeRequest", {})
    rag_context = state.get("rag", {}).get("lastContext", [])
    return {
        "reportId": f"rpt-{uuid.uuid4()}",
        "generatedAt": now,
        "changeRequest": change_request,
        "executiveSummary": {
            "overallRiskScore": 42,
            "summary": "Multi-agent analysis completed with manageable risk and strong deployment readiness.",
            "keyFindings": [
                "Critical vulnerability can be remediated by proposed update",
                "Dependencies identified and mitigation plan prepared",
                "Compliance posture acceptable with minor conditions",
            ],
            "recommendations": [
                {"id": "rec-1", "priority": "critical", "category": "Security", "text": "Proceed with patch in maintenance window", "estimatedEffort": "2 hours"},
                {"id": "rec-2", "priority": "high", "category": "Operations", "text": "Run rollback drill before deployment", "estimatedEffort": "1 hour"},
            ],
        },
        "technicalAnalysis": {
            "dependencies": [
                {"deviceId": "SCADA-001", "deviceName": "Central SCADA Server", "type": "SCADA", "connectionType": "Direct", "protocol": "OPC UA", "impactLevel": "high"},
                {"deviceId": "HMI-001", "deviceName": "Operator HMI", "type": "HMI", "connectionType": "Indirect", "protocol": "S7comm", "impactLevel": "medium"},
            ],
            "vulnerabilities": [
                {"cveId": "CVE-2024-38876", "description": "Buffer overflow in PLC firmware", "cvssScore": 9.8, "affectedComponent": "PLC firmware", "mitigation": "Apply vendor patch"},
            ],
            "complianceViolations": [
                {"id": "cv-1", "standard": "IEC 62443", "requirement": "SR 3.5", "gap": "Input validation gap", "severity": "medium", "remediation": "Enable strict validation profile"},
            ],
            "testPlan": {"totalTests": 56, "estimatedDuration": "5h 40m", "coverage": 96, "categories": []},
            "deploymentPlan": {"steps": [], "estimatedTotalDuration": "2h 10m", "rollbackTime": "37 min", "recommendedWindow": "Sunday 02:00-06:00 AM"},
        },
        "businessImpact": {
            "estimatedCost": 12500,
            "costBreakdown": {"implementation": 5000, "testing": 3500, "training": 1000, "downtime": 2500, "contingency": 500},
            "roi": 260,
            "paybackPeriod": "4 months",
            "operationalImpact": {"estimatedDowntime": "45 minutes", "productionImpact": 2.5, "performanceChange": 8.9},
            "riskMatrix": [],
            "stakeholderImpact": [],
        },
        "decision": {
            "approval": "approved-with-conditions",
            "conditions": ["Deploy in maintenance window", "Complete pre-deployment backup", "Maintain rollback readiness"],
            "rationale": "Risk is acceptable with conditions and security benefits are immediate.",
            "confidence": 94,
        },
        "agentContributions": [
            {"agentId": "orchestrator", "findingsCount": 2, "toolCallsCount": 2, "processingTime": "45s"},
            {"agentId": "security-scanner", "findingsCount": 2, "toolCallsCount": 2, "processingTime": "15s"},
            {"agentId": "risk-assessor", "findingsCount": 2, "toolCallsCount": 1, "processingTime": "18s"},
        ],
        "digitalTwinResults": {"simulationStatus": "completed", "confidence": 0.89},
        "supplyChainAnalysis": {"overallRisk": 28, "leadTimeAnalysis": {"currentLeadTime": "5 weeks"}},
        "sustainabilityAssessment": {"overallScore": 72, "carbonFootprint": {"emissionsDelta": -10}},
        "agentCollaboration": {"totalMessages": 24, "collaborationScore": 92},
        "knowledgeSources": rag_context,
        "confidenceBreakdown": {"overall": 91},
    }


def create_user(
    *,
    first_name: str,
    last_name: str,
    email: str,
    password: str,
) -> str:
    user_id = f"usr-{uuid.uuid4()}"
    full_name = f"{first_name.strip()} {last_name.strip()}".strip()
    with closing(get_connection()) as conn, conn:
        conn.execute(
            """
            INSERT INTO users
            (id, email, password_hash, full_name, role, mfa_code, is_active, created_at)
            VALUES (?, ?, ?, ?, ?, ?, 1, ?)
            """,
            (
                user_id,
                normalize_email(email),
                hash_password(password),
                full_name,
                "Engineer",
                DEMO_OTP_CODE,
                to_iso(now_utc()),
            ),
        )
    return user_id


def create_password_reset_request(email: str) -> tuple[str, str]:
    request_id = f"pr-{uuid.uuid4()}"
    code = generate_six_digit_code()
    created_at = now_utc()
    expires_at = created_at + timedelta(minutes=10)
    with closing(get_connection()) as conn, conn:
        conn.execute(
            """
            UPDATE password_reset_requests
            SET used = 1
            WHERE email = ? AND used = 0
            """,
            (email,),
        )
        conn.execute(
            """
            INSERT INTO password_reset_requests
            (id, email, code, created_at, expires_at, verified, used)
            VALUES (?, ?, ?, ?, ?, 0, 0)
            """,
            (request_id, email, code, to_iso(created_at), to_iso(expires_at)),
        )
    return request_id, code


def get_latest_password_reset_request(email: str) -> sqlite3.Row | None:
    with closing(get_connection()) as conn:
        return conn.execute(
            """
            SELECT *
            FROM password_reset_requests
            WHERE email = ? AND used = 0
            ORDER BY created_at DESC
            LIMIT 1
            """,
            (email,),
        ).fetchone()


def mark_reset_request_verified(request_id: str) -> None:
    with closing(get_connection()) as conn, conn:
        conn.execute(
            "UPDATE password_reset_requests SET verified = 1 WHERE id = ?",
            (request_id,),
        )


def mark_reset_request_used(request_id: str) -> None:
    with closing(get_connection()) as conn, conn:
        conn.execute(
            "UPDATE password_reset_requests SET used = 1 WHERE id = ?",
            (request_id,),
        )


def update_user_password(email: str, new_password: str) -> None:
    with closing(get_connection()) as conn, conn:
        conn.execute(
            """
            UPDATE users
            SET password_hash = ?
            WHERE email = ? AND is_active = 1
            """,
            (hash_password(new_password), normalize_email(email)),
        )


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

    @field_validator("email")
    @classmethod
    def normalize_email_field(cls, value: EmailStr) -> str:
        return normalize_email(str(value))


class SocialLoginRequest(BaseModel):
    provider: str
    email: EmailStr

    @field_validator("email")
    @classmethod
    def normalize_email_field(cls, value: EmailStr) -> str:
        return normalize_email(str(value))


class LoginResponse(BaseModel):
    requires2fa: bool
    pendingAuthId: str
    email: str


class Verify2FARequest(BaseModel):
    pendingAuthId: str
    code: str = Field(min_length=6, max_length=6)


class RegisterRequest(BaseModel):
    firstName: str = Field(min_length=2, max_length=100)
    lastName: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email_field(cls, value: EmailStr) -> str:
        return normalize_email(str(value))

    @field_validator("firstName", "lastName")
    @classmethod
    def validate_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Name cannot be empty")
        return cleaned


class RegisterResponse(BaseModel):
    userId: str
    email: str
    message: str


class ForgotPasswordRequestCodeRequest(BaseModel):
    email: EmailStr

    @field_validator("email")
    @classmethod
    def normalize_email_field(cls, value: EmailStr) -> str:
        return normalize_email(str(value))


class ForgotPasswordRequestCodeResponse(BaseModel):
    message: str
    expiresInSeconds: int


class ForgotPasswordVerifyCodeRequest(BaseModel):
    email: EmailStr
    code: str = Field(min_length=6, max_length=6)

    @field_validator("email")
    @classmethod
    def normalize_email_field(cls, value: EmailStr) -> str:
        return normalize_email(str(value))


class ForgotPasswordVerifyCodeResponse(BaseModel):
    verified: bool
    message: str


class ForgotPasswordResetRequest(BaseModel):
    email: EmailStr
    code: str = Field(min_length=6, max_length=6)
    newPassword: str = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email_field(cls, value: EmailStr) -> str:
        return normalize_email(str(value))


class ForgotPasswordResetResponse(BaseModel):
    status: str
    message: str


class Resend2FARequest(BaseModel):
    pendingAuthId: str


class Resend2FAResponse(BaseModel):
    pendingAuthId: str
    email: str
    expiresInSeconds: int


class LogoutResponse(BaseModel):
    status: str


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


class Scenario1CreateWorkflowRequest(BaseModel):
    scenarioInput: dict[str, Any]
    createdBy: str | None = None
    playbackSpeed: float | None = 1


class Scenario1ApproveRequest(BaseModel):
    approverName: str = Field(min_length=2, max_length=100)
    selectedOptionId: str | None = None
    comments: str | None = None
    decision: str = Field(default="APPROVE")


class Scenario1CopilotMessageRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


class Scenario1AutonomousModeRequest(BaseModel):
    enabled: bool


class Scenario1SelfHealingTriggerRequest(BaseModel):
    capabilityId: str = Field(min_length=1, max_length=100)


class Scenario2CreateWorkflowRequest(BaseModel):
    changeRequest: dict[str, Any]
    createdBy: str | None = None


class Scenario2SignApprovalRequest(BaseModel):
    approverName: str = Field(min_length=2, max_length=100)
    password: str = Field(min_length=1, max_length=128)
    mfaCode: str = Field(min_length=6, max_length=6)
    comments: str | None = None


class Scenario3CreateWorkflowRequest(BaseModel):
    changeRequest: dict[str, Any]
    createdBy: str | None = None


class RagIngestRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    content: str = Field(min_length=1, max_length=200000)
    source: str | None = Field(default=None, max_length=500)
    scenarioType: str | None = None
    workflowId: str | None = None
    metadata: dict[str, Any] | None = None

    @field_validator("scenarioType")
    @classmethod
    def validate_scenario_type(cls, value: str | None) -> str | None:
        if value is None:
            return None
        allowed = {"scenario1-r", "scenario2-r", "scenario3-r"}
        if value not in allowed:
            raise ValueError("Unsupported scenario type")
        return value


class RagIngestResponse(BaseModel):
    documentId: str
    chunksIndexed: int
    title: str
    scenarioType: str | None = None
    workflowId: str | None = None


class RagQueryRequest(BaseModel):
    query: str = Field(min_length=1, max_length=2000)
    topK: int = Field(default=RAG_DEFAULT_TOP_K, ge=1, le=RAG_MAX_TOP_K)
    scenarioType: str | None = None
    workflowId: str | None = None
    includeChunkText: bool = True

    @field_validator("scenarioType")
    @classmethod
    def validate_scenario_type(cls, value: str | None) -> str | None:
        if value is None:
            return None
        allowed = {"scenario1-r", "scenario2-r", "scenario3-r"}
        if value not in allowed:
            raise ValueError("Unsupported scenario type")
        return value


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


@app.post("/api/auth/register", response_model=RegisterResponse, status_code=201)
def register(payload: RegisterRequest) -> RegisterResponse:
    validate_password_strength(payload.password)
    existing_user = get_user_by_email(payload.email)
    if existing_user is not None:
        raise HTTPException(status_code=409, detail="Email is already registered")

    try:
        user_id = create_user(
            first_name=payload.firstName,
            last_name=payload.lastName,
            email=payload.email,
            password=payload.password,
        )
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="Email is already registered")

    return RegisterResponse(
        userId=user_id,
        email=payload.email,
        message="Account created successfully",
    )


@app.post(
    "/api/auth/forgot-password/request-code",
    response_model=ForgotPasswordRequestCodeResponse,
)
def forgot_password_request_code(
    payload: ForgotPasswordRequestCodeRequest,
) -> ForgotPasswordRequestCodeResponse:
    user = get_user_by_email(payload.email)
    if user is not None:
        create_password_reset_request(payload.email)

    # Keep response generic to avoid account enumeration.
    return ForgotPasswordRequestCodeResponse(
        message="If the email is registered, a reset code has been sent",
        expiresInSeconds=600,
    )


@app.post(
    "/api/auth/forgot-password/verify-code",
    response_model=ForgotPasswordVerifyCodeResponse,
)
def forgot_password_verify_code(
    payload: ForgotPasswordVerifyCodeRequest,
) -> ForgotPasswordVerifyCodeResponse:
    reset_request = get_latest_password_reset_request(payload.email)
    if reset_request is None:
        raise HTTPException(status_code=400, detail="Invalid or expired verification code")

    expiry = datetime.fromisoformat(reset_request["expires_at"])
    if now_utc() > expiry:
        mark_reset_request_used(reset_request["id"])
        raise HTTPException(status_code=400, detail="Verification code expired")

    if payload.code != reset_request["code"]:
        raise HTTPException(status_code=401, detail="Invalid verification code")

    mark_reset_request_verified(reset_request["id"])
    return ForgotPasswordVerifyCodeResponse(
        verified=True,
        message="Verification code accepted",
    )


@app.post("/api/auth/forgot-password/reset", response_model=ForgotPasswordResetResponse)
def forgot_password_reset(
    payload: ForgotPasswordResetRequest,
) -> ForgotPasswordResetResponse:
    validate_password_strength(payload.newPassword)
    reset_request = get_latest_password_reset_request(payload.email)
    if reset_request is None:
        raise HTTPException(status_code=400, detail="Invalid or expired reset request")

    expiry = datetime.fromisoformat(reset_request["expires_at"])
    if now_utc() > expiry:
        mark_reset_request_used(reset_request["id"])
        raise HTTPException(status_code=400, detail="Reset request expired")

    if payload.code != reset_request["code"]:
        raise HTTPException(status_code=401, detail="Invalid verification code")

    if reset_request["verified"] != 1:
        raise HTTPException(status_code=400, detail="Verification step is incomplete")

    update_user_password(payload.email, payload.newPassword)
    mark_reset_request_used(reset_request["id"])
    return ForgotPasswordResetResponse(
        status="password_updated",
        message="Password reset successful",
    )


@app.post("/api/auth/resend-2fa", response_model=Resend2FAResponse)
def resend_two_factor(payload: Resend2FARequest) -> Resend2FAResponse:
    pending = get_pending_auth(payload.pendingAuthId)
    if pending is None:
        raise HTTPException(status_code=400, detail="Invalid pending auth request")

    if pending["used"] == 1:
        raise HTTPException(status_code=400, detail="Pending auth already used")

    expiry = datetime.fromisoformat(pending["expires_at"])
    if now_utc() > expiry:
        raise HTTPException(status_code=400, detail="Pending auth expired")

    email = normalize_email(pending["email"])
    invalidate_pending_auths(email)
    new_pending_id = create_pending_auth(email)
    return Resend2FAResponse(
        pendingAuthId=new_pending_id,
        email=email,
        expiresInSeconds=600,
    )


@app.post("/api/auth/logout", response_model=LogoutResponse)
def logout(authorization: str | None = Header(default=None)) -> LogoutResponse:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")

    token = authorization.replace("Bearer ", "", 1).strip()
    session = get_session(token)
    if session is None:
        raise HTTPException(status_code=401, detail="Invalid session token")

    delete_session(token)
    return LogoutResponse(status="logged_out")


@app.get("/api/auth/me")
def me(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    user = validate_auth_token(authorization)
    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["full_name"],
        "role": user["role"],
        "mfaVerified": True,
    }


@app.get("/api/scenario1-r/demo-options")
def get_scenario1_demo_options(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    validate_auth_token(authorization)
    return {"items": _default_scenario1_demo_options()}


@app.post("/api/scenario1-r/workflows")
def create_scenario1_workflow(
    payload: Scenario1CreateWorkflowRequest,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    user = validate_auth_token(authorization)
    created_by = payload.createdBy or user["email"]
    state = _scenario1_create_workflow(
        scenario_input=payload.scenarioInput,
        created_by=created_by,
    )
    if payload.playbackSpeed:
        state["uiState"]["playbackSpeed"] = payload.playbackSpeed
        _scenario1_save_workflow_state(state["workflow"]["id"], state)

    return {
        "workflowId": state["workflow"]["id"],
        "status": state["workflow"]["status"],
        "currentPhase": state["workflow"]["currentPhase"],
        "state": state,
    }


@app.get("/api/scenario1-r/workflows")
def list_scenario1_workflows(
    authorization: str | None = Header(default=None),
    mine_only: bool = True,
) -> dict[str, Any]:
    user = validate_auth_token(authorization)
    created_by = user["email"] if mine_only else None
    return {"items": _scenario1_list_workflows(created_by=created_by)}


@app.get("/api/scenario1-r/workflows/{workflow_id}")
def get_scenario1_workflow(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    return _scenario1_get_workflow_state(workflow_id)


@app.get("/api/scenario1-r/workflows/{workflow_id}/orchestra")
def get_scenario1_orchestra_state(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario1_get_workflow_state(workflow_id)
    return {
        "workflow": state["workflow"],
        "uiState": state["uiState"],
        "scenarioInput": state["scenarioInput"],
        "agents": state["agents"],
        "phases": state["phases"],
        "timeline": state["timeline"],
        "copilot": state["copilot"],
        "communications": state["communications"],
        "predictions": state["predictions"],
        "anomalies": state["anomalies"],
        "autonomousMode": state["autonomousMode"],
        "selfHealing": state["selfHealing"],
    }


@app.get("/api/scenario1-r/workflows/{workflow_id}/approval")
def get_scenario1_approval_state(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario1_get_workflow_state(workflow_id)
    return {
        "workflow": state["workflow"],
        "decision": state["decision"],
        "approvalRequest": state["approvalRequest"],
        "recoveryPlan": state["recoveryPlan"],
        "scenarioInput": state["scenarioInput"],
    }


@app.post("/api/scenario1-r/workflows/{workflow_id}/approval")
def decide_scenario1_approval(
    workflow_id: str,
    payload: Scenario1ApproveRequest,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario1_get_workflow_state(workflow_id)
    decision = payload.decision.strip().upper()
    if decision not in {"APPROVE", "REJECT"}:
        raise HTTPException(status_code=400, detail="decision must be APPROVE or REJECT")

    approval_entry = {
        "approverId": "USR-001",
        "approverName": payload.approverName,
        "decision": decision,
        "comments": payload.comments,
        "timestamp": to_iso(now_utc()),
        "signatureHash": f"sha256:{uuid.uuid4().hex}",
    }
    state["approvalRequest"]["currentApprovals"].append(approval_entry)

    if decision == "APPROVE":
        if payload.selectedOptionId:
            state["decision"]["selectedOption"] = payload.selectedOptionId
        state["approvalRequest"]["status"] = "APPROVED"
        state["workflow"]["status"] = "RUNNING"
        state["workflow"]["currentPhase"] = "RECOVERY_EXECUTION"
        state["uiState"]["currentScreen"] = "EXECUTION"
        state["recoveryPlan"]["status"] = "IN_PROGRESS"

        for phase in state["phases"]:
            if phase["phase"] in {"AGENT_INITIALIZATION", "CRISIS_ANALYSIS", "STRATEGY_GENERATION", "HUMAN_APPROVAL"}:
                phase["status"] = "COMPLETED"
                phase["progress"] = 100
            elif phase["phase"] == "RECOVERY_EXECUTION":
                phase["status"] = "ACTIVE"
                phase["progress"] = 10

        if state["recoveryPlan"]["steps"]:
            state["recoveryPlan"]["steps"][0]["status"] = "IN_PROGRESS"
            state["recoveryPlan"]["steps"][0]["progress"] = 25

        _scenario1_add_timeline_event(
            state,
            event_type="APPROVAL_RECEIVED",
            category="HUMAN",
            title="Approval Granted",
            description=f"{payload.approverName} approved the recovery plan",
            actor=payload.approverName,
            actor_type="HUMAN",
            severity="SUCCESS",
        )
    else:
        state["approvalRequest"]["status"] = "REJECTED"
        state["workflow"]["status"] = "PAUSED"
        state["uiState"]["currentScreen"] = "APPROVAL"
        state["recoveryPlan"]["status"] = "REQUIRES_REVIEW"
        _scenario1_add_timeline_event(
            state,
            event_type="APPROVAL_RECEIVED",
            category="HUMAN",
            title="Approval Rejected",
            description=f"{payload.approverName} rejected the recovery plan",
            actor=payload.approverName,
            actor_type="HUMAN",
            severity="ERROR",
        )

    _scenario1_save_workflow_state(workflow_id, state)
    return {
        "workflow": state["workflow"],
        "approvalRequest": state["approvalRequest"],
        "decision": state["decision"],
        "recoveryPlan": state["recoveryPlan"],
    }


@app.get("/api/scenario1-r/workflows/{workflow_id}/execution")
def get_scenario1_execution_state(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario1_get_workflow_state(workflow_id)
    return {
        "workflow": state["workflow"],
        "recoveryPlan": state["recoveryPlan"],
        "timeline": state["timeline"],
        "phases": state["phases"],
    }


@app.post("/api/scenario1-r/workflows/{workflow_id}/execution/advance")
def advance_scenario1_execution(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario1_get_workflow_state(workflow_id)
    steps = state["recoveryPlan"]["steps"]

    active_index = next((i for i, step in enumerate(steps) if step["status"] == "IN_PROGRESS"), None)
    if active_index is None:
        active_index = next((i for i, step in enumerate(steps) if step["status"] == "PENDING"), None)
        if active_index is None:
            raise HTTPException(status_code=400, detail="All recovery steps already completed")
        steps[active_index]["status"] = "IN_PROGRESS"
        steps[active_index]["progress"] = 20

    steps[active_index]["progress"] = min(100, steps[active_index]["progress"] + 40)
    if steps[active_index]["progress"] >= 100:
        steps[active_index]["status"] = "COMPLETED"
        _scenario1_add_timeline_event(
            state,
            event_type="STEP_COMPLETED",
            category="EXECUTION",
            title="Recovery Step Completed",
            description=f"{steps[active_index]['name']} completed",
            actor="EXECUTION_CONTROLLER",
            actor_type="AGENT",
            severity="SUCCESS",
        )
        next_index = active_index + 1
        if next_index < len(steps):
            steps[next_index]["status"] = "IN_PROGRESS"
            steps[next_index]["progress"] = 10
            _scenario1_add_timeline_event(
                state,
                event_type="STEP_STARTED",
                category="EXECUTION",
                title="Recovery Step Started",
                description=f"{steps[next_index]['name']} started",
                actor="EXECUTION_CONTROLLER",
                actor_type="AGENT",
                severity="INFO",
            )

    completed_steps = sum(1 for step in steps if step["status"] == "COMPLETED")
    total_steps = len(steps)
    progress = int((completed_steps / total_steps) * 100)
    for phase in state["phases"]:
        if phase["phase"] == "RECOVERY_EXECUTION":
            phase["status"] = "ACTIVE"
            phase["progress"] = progress

    if completed_steps == total_steps:
        state["recoveryPlan"]["status"] = "COMPLETED"
        for checkpoint in state["recoveryPlan"]["checkpoints"]:
            checkpoint["status"] = "APPROVED"
        for phase in state["phases"]:
            if phase["phase"] == "RECOVERY_EXECUTION":
                phase["status"] = "COMPLETED"
                phase["progress"] = 100
            elif phase["phase"] == "VALIDATION_TESTING":
                phase["status"] = "ACTIVE"
                phase["progress"] = 100
            elif phase["phase"] == "OUTPUT_GENERATION":
                phase["status"] = "ACTIVE"
                phase["progress"] = 100
        state["workflow"]["status"] = "COMPLETED"
        state["workflow"]["currentPhase"] = "OUTPUT_GENERATION"
        state["uiState"]["currentScreen"] = "RESULTS"
        state["output"] = _scenario1_generate_output(state)
        _scenario1_add_timeline_event(
            state,
            event_type="WORKFLOW_COMPLETED",
            category="SYSTEM",
            title="Workflow Completed Successfully",
            description="Recovery execution and validation completed",
            actor="MASTER_ORCHESTRATOR",
            actor_type="AGENT",
            severity="SUCCESS",
        )

    _scenario1_save_workflow_state(workflow_id, state)
    return {
        "workflow": state["workflow"],
        "recoveryPlan": state["recoveryPlan"],
        "phases": state["phases"],
        "timeline": state["timeline"],
    }


@app.post("/api/scenario1-r/workflows/{workflow_id}/execution/complete")
def complete_scenario1_execution(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario1_get_workflow_state(workflow_id)

    for step in state["recoveryPlan"]["steps"]:
        step["status"] = "COMPLETED"
        step["progress"] = 100
    for checkpoint in state["recoveryPlan"]["checkpoints"]:
        checkpoint["status"] = "APPROVED"

    state["recoveryPlan"]["status"] = "COMPLETED"
    state["workflow"]["status"] = "COMPLETED"
    state["workflow"]["currentPhase"] = "OUTPUT_GENERATION"
    state["uiState"]["currentScreen"] = "RESULTS"
    state["output"] = _scenario1_generate_output(state)

    for phase in state["phases"]:
        if phase["phase"] in {"RECOVERY_EXECUTION", "VALIDATION_TESTING", "OUTPUT_GENERATION"}:
            phase["status"] = "COMPLETED"
            phase["progress"] = 100

    _scenario1_add_timeline_event(
        state,
        event_type="WORKFLOW_COMPLETED",
        category="SYSTEM",
        title="Workflow Completed Successfully",
        description="Execution finalized and final reports generated",
        actor="MASTER_ORCHESTRATOR",
        actor_type="AGENT",
        severity="SUCCESS",
    )
    _scenario1_save_workflow_state(workflow_id, state)
    return {
        "workflow": state["workflow"],
        "recoveryPlan": state["recoveryPlan"],
        "output": state["output"],
    }


@app.get("/api/scenario1-r/workflows/{workflow_id}/results")
def get_scenario1_results(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario1_get_workflow_state(workflow_id)
    return {
        "workflow": state["workflow"],
        "output": state["output"],
        "digitalTwins": state["digitalTwins"],
        "selfHealing": state["selfHealing"],
        "knowledgeBase": state["knowledgeBase"],
        "autonomousMode": state["autonomousMode"],
        "predictions": state["predictions"],
    }


@app.post("/api/scenario1-r/workflows/{workflow_id}/copilot/message")
def post_scenario1_copilot_message(
    workflow_id: str,
    payload: Scenario1CopilotMessageRequest,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario1_get_workflow_state(workflow_id)
    now = to_iso(now_utc())
    state["copilot"]["conversationHistory"].append(
        {
            "id": f"msg-{uuid.uuid4()}",
            "role": "USER",
            "content": payload.message,
            "timestamp": now,
            "messageType": "QUERY",
        }
    )

    lower = payload.message.lower()
    if "risk" in lower:
        reply = "Overall risk is MEDIUM with high confidence in the selected recovery strategy."
    elif "status" in lower:
        reply = f"Workflow status is {state['workflow']['status']} in phase {state['workflow']['currentPhase']}."
    elif "next" in lower:
        reply = "Next recommended action is to continue execution or review the approval decision."
    else:
        reply = "I can help with workflow status, risk summary, approval reasoning, and next actions."

    rag_matches = _query_rag_chunks(
        query=payload.message,
        top_k=3,
        scenario_type="scenario1-r",
        workflow_id=workflow_id,
    )
    references = _format_rag_references(rag_matches)
    if references:
        reply = f"{reply} Relevant references: {references}."

    response_msg = {
        "id": f"msg-{uuid.uuid4()}",
        "role": "COPILOT",
        "content": reply,
        "timestamp": now,
        "messageType": "RESPONSE",
        "confidence": 92,
        "references": [
            {
                "documentId": item["documentId"],
                "title": item["title"],
                "score": item["score"],
                "chunkIndex": item["chunkIndex"],
            }
            for item in rag_matches
        ],
    }
    state["copilot"]["conversationHistory"].append(response_msg)
    _scenario1_save_workflow_state(workflow_id, state)
    return {"response": response_msg, "copilot": state["copilot"]}


@app.post("/api/scenario1-r/workflows/{workflow_id}/autonomous-mode")
def set_scenario1_autonomous_mode(
    workflow_id: str,
    payload: Scenario1AutonomousModeRequest,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario1_get_workflow_state(workflow_id)
    state["autonomousMode"]["enabled"] = payload.enabled
    _scenario1_add_timeline_event(
        state,
        event_type="DECISION_MADE",
        category="SYSTEM",
        title="Autonomous Mode Updated",
        description=f"Autonomous mode set to {'enabled' if payload.enabled else 'disabled'}",
        actor="MASTER_ORCHESTRATOR",
        actor_type="AGENT",
        severity="INFO",
    )
    _scenario1_save_workflow_state(workflow_id, state)
    return {"autonomousMode": state["autonomousMode"]}


@app.post("/api/scenario1-r/workflows/{workflow_id}/self-healing/trigger")
def trigger_scenario1_self_healing(
    workflow_id: str,
    payload: Scenario1SelfHealingTriggerRequest,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario1_get_workflow_state(workflow_id)
    capability = next(
        (c for c in state["selfHealing"]["capabilities"] if c["id"] == payload.capabilityId),
        None,
    )
    if capability is None:
        raise HTTPException(status_code=404, detail="Self-healing capability not found")

    remediation = {
        "id": f"rem-{uuid.uuid4()}",
        "capability": capability["name"],
        "status": "SUCCESS",
        "triggeredAt": to_iso(now_utc()),
        "endTime": to_iso(now_utc()),
    }
    state["selfHealing"]["activeRemediations"].append(remediation)
    state["selfHealing"]["metrics"]["totalRemediations"] += 1
    state["selfHealing"]["metrics"]["successfulRemediations"] += 1
    state["selfHealing"]["learningHistory"].append(
        {
            "id": f"learn-{uuid.uuid4()}",
            "pattern": capability["name"],
            "action": "Auto-remediation executed",
            "outcome": "SUCCESS",
            "timestamp": to_iso(now_utc()),
        }
    )
    _scenario1_add_timeline_event(
        state,
        event_type="STEP_COMPLETED",
        category="EXECUTION",
        title="Self-Healing Action Completed",
        description=f"{capability['name']} executed successfully",
        actor="EXECUTION_CONTROLLER",
        actor_type="AGENT",
        severity="SUCCESS",
    )
    _scenario1_save_workflow_state(workflow_id, state)
    return {"selfHealing": state["selfHealing"], "remediation": remediation}


@app.get("/api/scenario2-r/demo-options")
def get_scenario2_demo_options(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    validate_auth_token(authorization)
    return {"items": _default_scenario2_demo_options()}


@app.post("/api/scenario2-r/workflows")
def create_scenario2_workflow(
    payload: Scenario2CreateWorkflowRequest,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    user = validate_auth_token(authorization)
    created_by = payload.createdBy or user["email"]
    state = _scenario2_create_workflow(change_request=payload.changeRequest, created_by=created_by)
    return {"workflowId": state["workflow"]["id"], "state": state}


@app.get("/api/scenario2-r/workflows")
def list_scenario2_workflows(
    authorization: str | None = Header(default=None),
    mine_only: bool = True,
) -> dict[str, Any]:
    user = validate_auth_token(authorization)
    created_by = user["email"] if mine_only else None
    return {"items": _scenario2_list_workflows(created_by=created_by)}


@app.get("/api/scenario2-r/workflows/{workflow_id}")
def get_scenario2_workflow(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    return _scenario2_get_workflow_state(workflow_id)


@app.post("/api/scenario2-r/workflows/{workflow_id}/screen/advance")
def advance_scenario2_screen(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario2_get_workflow_state(workflow_id)
    current = state["workflow"]["currentScreen"]
    state["workflow"]["currentScreen"] = min(state["workflow"]["totalScreens"], current + 1)
    _scenario2_save_workflow_state(workflow_id, state)
    return {"currentScreen": state["workflow"]["currentScreen"]}


@app.post("/api/scenario2-r/workflows/{workflow_id}/processing/start")
def start_scenario2_processing(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario2_get_workflow_state(workflow_id)
    state["isProcessing"] = True
    state["workflow"]["status"] = "processing"
    state["workflow"]["currentScreen"] = max(state["workflow"]["currentScreen"], 3)
    state["orchestrationPlan"]["status"] = "executing"
    state["orchestrationPlan"]["startTime"] = to_iso(now_utc())
    state["timeline"].append(
        {
            "id": f"tl-{uuid.uuid4()}",
            "timestamp": to_iso(now_utc()),
            "action": "AI Processing Initiated",
            "category": "system",
            "details": "Multi-agent workflow started",
        }
    )
    _scenario2_save_workflow_state(workflow_id, state)
    return {
        "workflow": state["workflow"],
        "orchestrationPlan": state["orchestrationPlan"],
        "timeline": state["timeline"],
    }


@app.post("/api/scenario2-r/workflows/{workflow_id}/processing/advance")
def advance_scenario2_processing(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario2_get_workflow_state(workflow_id)
    plan = state["orchestrationPlan"]
    steps = plan["steps"]

    next_step = next((step for step in steps if step["status"] == "pending"), None)
    if next_step is None:
        plan["status"] = "complete"
        state["isProcessing"] = False
        state["workflow"]["status"] = "ready_for_approval"
        state["workflow"]["currentScreen"] = max(state["workflow"]["currentScreen"], 6)
        _scenario2_save_workflow_state(workflow_id, state)
        return {"workflow": state["workflow"], "orchestrationPlan": plan}

    next_step["status"] = "complete"
    plan["currentStep"] = next_step["order"]
    plan["status"] = "executing"
    state["messages"].append(
        {
            "id": f"msg-{uuid.uuid4()}",
            "agentId": next_step["agentId"],
            "role": "agent",
            "content": f"{next_step['agentName']} completed action: {next_step['action']}",
            "timestamp": to_iso(now_utc()),
        }
    )
    state["timeline"].append(
        {
            "id": f"tl-{uuid.uuid4()}",
            "timestamp": to_iso(now_utc()),
            "action": f"{next_step['agentName']} completed",
            "category": "agent",
            "details": next_step["action"],
        }
    )

    completed = sum(1 for step in steps if step["status"] == "complete")
    state["metrics"]["totalTokensUsed"] += 1200
    state["metrics"]["estimatedLLMCost"] = round(state["metrics"]["totalTokensUsed"] * 0.00001, 4)
    if completed >= 4 and not state["documents"]:
        state["documents"] = [
            {"id": "doc-1", "name": "Change Control Record", "type": "CCR", "status": "ready", "pageCount": 24, "wordCount": 6800, "complianceScore": 96},
            {"id": "doc-2", "name": "Risk Assessment", "type": "FMEA", "status": "ready", "pageCount": 18, "wordCount": 5300, "complianceScore": 95},
            {"id": "doc-3", "name": "Validation Protocol", "type": "VMP", "status": "ready", "pageCount": 31, "wordCount": 9100, "complianceScore": 97},
        ]
        state["complianceChecks"] = [
            {"id": "cc-1", "standard": "FDA 21 CFR Part 11", "status": "compliant", "findings": []},
            {"id": "cc-2", "standard": "EU GMP Annex 11", "status": "compliant", "findings": []},
            {"id": "cc-3", "standard": "ICH Q9", "status": "needs_review", "findings": ["Finalize residual risk note"]},
        ]
        state["riskAssessment"] = {
            "overallRisk": "medium",
            "rpnScore": 67,
            "failureModes": [{"id": "fm-1", "mode": "Parameter drift", "severity": "medium", "rpn": 168}],
        }

    if completed == len(steps):
        plan["status"] = "complete"
        state["isProcessing"] = False
        state["workflow"]["status"] = "ready_for_approval"
        state["workflow"]["currentScreen"] = 6
        state["metrics"]["documentsGenerated"] = len(state["documents"])
        state["enhancedResults"] = {
            "executionSummary": {
                "totalDuration": 210000,
                "agentsInvolved": 7,
                "documentsGenerated": len(state["documents"]),
                "complianceScore": 96,
                "riskScore": 67,
                "autonomousDecisionsMade": 5,
                "selfHealingActionsExecuted": 4,
                "anomaliesDetected": 2,
                "humanInterventionsRequired": 1,
                "estimatedValueCreated": 5999.53,
            }
        }

    _scenario2_save_workflow_state(workflow_id, state)
    return {
        "workflow": state["workflow"],
        "orchestrationPlan": plan,
        "documents": state["documents"],
        "complianceChecks": state["complianceChecks"],
        "riskAssessment": state["riskAssessment"],
    }


@app.post("/api/scenario2-r/workflows/{workflow_id}/approval/sign")
def sign_scenario2_approval(
    workflow_id: str,
    payload: Scenario2SignApprovalRequest,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    if payload.mfaCode != DEMO_OTP_CODE:
        raise HTTPException(status_code=401, detail="Invalid MFA code")

    state = _scenario2_get_workflow_state(workflow_id)
    approval = state["approvalWorkflow"]
    steps = approval["steps"]
    idx = approval["currentStepIndex"]
    if idx >= len(steps):
        approval["status"] = "approved"
    else:
        step = steps[idx]
        step["status"] = "approved"
        step["completedAt"] = to_iso(now_utc())
        step["signature"] = {
            "signedBy": payload.approverName,
            "signatureHash": f"sha256:{uuid.uuid4().hex}",
            "timestamp": to_iso(now_utc()),
            "comments": payload.comments,
        }
        approval["currentStepIndex"] = idx + 1
        if approval["currentStepIndex"] >= len(steps):
            approval["status"] = "approved"
            approval["completedAt"] = to_iso(now_utc())
            state["workflow"]["status"] = "completed"
            state["workflow"]["currentScreen"] = 7
        else:
            approval["status"] = "in_progress"

    state["auditTrail"].append(
        {
            "id": f"aud-{uuid.uuid4()}",
            "timestamp": to_iso(now_utc()),
            "action": "Digital Signature Applied",
            "category": "approval",
            "user": payload.approverName,
            "details": f"Approval step {approval['currentStepIndex']} signed",
        }
    )
    _scenario2_save_workflow_state(workflow_id, state)
    return {"workflow": state["workflow"], "approvalWorkflow": approval, "auditTrail": state["auditTrail"]}


@app.get("/api/scenario2-r/workflows/{workflow_id}/results")
def get_scenario2_results(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario2_get_workflow_state(workflow_id)
    return {
        "workflow": state["workflow"],
        "documents": state["documents"],
        "complianceChecks": state["complianceChecks"],
        "riskAssessment": state["riskAssessment"],
        "approvalWorkflow": state["approvalWorkflow"],
        "enhancedResults": state["enhancedResults"],
        "metrics": state["metrics"],
    }


@app.get("/api/scenario3-r/demo-options")
def get_scenario3_demo_options(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    validate_auth_token(authorization)
    return {"items": _default_scenario3_demo_options()}


@app.post("/api/scenario3-r/workflows")
def create_scenario3_workflow(
    payload: Scenario3CreateWorkflowRequest,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    user = validate_auth_token(authorization)
    created_by = payload.createdBy or user["email"]
    state = _scenario3_create_workflow(change_request=payload.changeRequest, created_by=created_by)
    return {"workflowId": state["workflow"]["id"], "state": state}


@app.get("/api/scenario3-r/workflows")
def list_scenario3_workflows(
    authorization: str | None = Header(default=None),
    mine_only: bool = True,
) -> dict[str, Any]:
    user = validate_auth_token(authorization)
    created_by = user["email"] if mine_only else None
    return {"items": _scenario3_list_workflows(created_by=created_by)}


@app.get("/api/scenario3-r/workflows/{workflow_id}")
def get_scenario3_workflow(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    return _scenario3_get_workflow_state(workflow_id)


@app.get("/api/scenario3-r/workflows/{workflow_id}/orchestration")
def get_scenario3_orchestration(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario3_get_workflow_state(workflow_id)
    return {
        "workflow": state["workflow"],
        "changeRequest": state["changeRequest"],
        "phases": state["phases"],
        "agents": state["agents"],
        "thoughts": state["thoughts"],
        "toolCalls": state["toolCalls"],
        "findings": state["findings"],
        "messages": state["messages"],
    }


@app.post("/api/scenario3-r/workflows/{workflow_id}/orchestration/step")
def step_scenario3_orchestration(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario3_get_workflow_state(workflow_id)
    step_counter = state["workflow"].get("stepCounter", 0) + 1
    state["workflow"]["stepCounter"] = step_counter
    state["workflow"]["status"] = "running"

    phase_order = ["initialization", "discovery", "analysis", "advanced-intelligence", "planning", "synthesis"]
    phase_idx = min(len(phase_order) - 1, (step_counter - 1) // 2)
    current_phase = phase_order[phase_idx]
    state["workflow"]["currentPhase"] = current_phase

    for phase in state["phases"]:
        if phase["id"] == current_phase:
            phase["status"] = "active"
            phase["progress"] = min(100, phase["progress"] + 50)
            if phase["progress"] == 100:
                phase["status"] = "completed"
        elif phase_order.index(phase["id"]) < phase_idx:
            phase["status"] = "completed"
            phase["progress"] = 100

    if "rag" not in state:
        state["rag"] = {"lastQuery": None, "lastRetrievedAt": None, "lastContext": []}

    change_request = state.get("changeRequest", {})
    rag_query = (
        f"{current_phase} "
        f"{change_request.get('title', '')} "
        f"{change_request.get('description', '')}"
    ).strip()
    rag_matches = _query_rag_chunks(
        query=rag_query or current_phase,
        top_k=3,
        scenario_type="scenario3-r",
        workflow_id=workflow_id,
    )
    state["rag"]["lastQuery"] = rag_query
    state["rag"]["lastRetrievedAt"] = to_iso(now_utc())
    state["rag"]["lastContext"] = [
        {
            "documentId": item["documentId"],
            "title": item["title"],
            "source": item["source"],
            "score": item["score"],
            "chunkIndex": item["chunkIndex"],
            "excerpt": item["chunkText"][:280],
        }
        for item in rag_matches
    ]
    references = _format_rag_references(rag_matches)

    thought = {
        "id": f"th-{uuid.uuid4()}",
        "agentId": "orchestrator",
        "timestamp": to_iso(now_utc()),
        "type": "reasoning",
        "content": (
            f"Processing phase {current_phase} for change request analysis."
            + (f" Grounded on retrieved references: {references}." if references else "")
        ),
        "confidence": 92,
        "tokens": 120,
    }
    tool_call = {
        "id": f"tc-{uuid.uuid4()}",
        "agentId": "orchestrator",
        "toolName": "rag_retrieve",
        "timestamp": to_iso(now_utc()),
        "status": "completed",
        "parameters": {"phase": current_phase, "query": rag_query, "resultCount": len(rag_matches)},
        "duration": 2400,
    }
    finding = {
        "id": f"fd-{uuid.uuid4()}",
        "agentId": "risk-assessor",
        "timestamp": to_iso(now_utc()),
        "category": "risk",
        "severity": "medium",
        "title": f"Phase {current_phase} intermediate assessment",
        "description": "No blocking risk detected in this step.",
    }
    message = {
        "id": f"msg-{uuid.uuid4()}",
        "fromAgent": "orchestrator",
        "toAgent": "all",
        "timestamp": to_iso(now_utc()),
        "priority": "normal",
        "type": "update",
        "subject": f"{current_phase} progress",
        "content": (
            "Continuing analysis pipeline."
            + (f" Context used: {references}." if references else "")
        ),
    }

    state["thoughts"].insert(0, thought)
    state["toolCalls"].insert(0, tool_call)
    state["findings"].insert(0, finding)
    state["messages"].insert(0, message)
    state["thoughts"] = state["thoughts"][:50]
    state["toolCalls"] = state["toolCalls"][:50]
    state["findings"] = state["findings"][:50]
    state["messages"] = state["messages"][:50]

    if step_counter >= 12:
        state["workflow"]["status"] = "completed"
        state["workflow"]["currentPhase"] = "synthesis"
        state["finalReport"] = _scenario3_generate_report(state)
        for phase in state["phases"]:
            phase["status"] = "completed"
            phase["progress"] = 100

    _scenario3_save_workflow_state(workflow_id, state)
    return {
        "workflow": state["workflow"],
        "phases": state["phases"],
        "thought": thought,
        "toolCall": tool_call,
        "finding": finding,
        "message": message,
        "ragContext": state["rag"]["lastContext"],
        "analysisComplete": state["workflow"]["status"] == "completed",
    }


@app.post("/api/scenario3-r/workflows/{workflow_id}/complete")
def complete_scenario3_analysis(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario3_get_workflow_state(workflow_id)
    state["workflow"]["status"] = "completed"
    state["workflow"]["currentPhase"] = "synthesis"
    state["workflow"]["stepCounter"] = max(12, state["workflow"].get("stepCounter", 0))
    for phase in state["phases"]:
        phase["status"] = "completed"
        phase["progress"] = 100
    state["finalReport"] = _scenario3_generate_report(state)
    _scenario3_save_workflow_state(workflow_id, state)
    return {"workflow": state["workflow"], "finalReport": state["finalReport"]}


@app.get("/api/scenario3-r/workflows/{workflow_id}/results")
def get_scenario3_results(
    workflow_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    validate_auth_token(authorization)
    state = _scenario3_get_workflow_state(workflow_id)
    return {
        "workflow": state["workflow"],
        "changeRequest": state["changeRequest"],
        "finalReport": state["finalReport"],
    }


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


def rag_ingest_document(
    payload: RagIngestRequest,
    authorization: str | None = None,
) -> RagIngestResponse:
    user = validate_auth_token(authorization)
    document_id, chunks_count = _store_rag_document(
        created_by=user["email"],
        title=payload.title,
        content=payload.content,
        source=payload.source,
        scenario_type=payload.scenarioType,
        workflow_id=payload.workflowId,
        metadata=payload.metadata,
    )
    return RagIngestResponse(
        documentId=document_id,
        chunksIndexed=chunks_count,
        title=payload.title,
        scenarioType=payload.scenarioType,
        workflowId=payload.workflowId,
    )


def rag_query(
    payload: RagQueryRequest,
    authorization: str | None = None,
) -> dict[str, Any]:
    validate_auth_token(authorization)
    matches = _query_rag_chunks(
        query=payload.query,
        top_k=payload.topK,
        scenario_type=payload.scenarioType,
        workflow_id=payload.workflowId,
    )
    if not payload.includeChunkText:
        for match in matches:
            match.pop("chunkText", None)
    return {"query": payload.query, "matches": matches}


def rag_list_documents(
    authorization: str | None = None,
    scenario_type: str | None = None,
    workflow_id: str | None = None,
) -> dict[str, Any]:
    user = validate_auth_token(authorization)
    docs = _list_rag_documents(
        created_by=user["email"],
        scenario_type=scenario_type,
        workflow_id=workflow_id,
    )
    return {"items": docs}
