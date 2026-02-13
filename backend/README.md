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

Or from project root:

```powershell
uvicorn backend.app:app --reload --host 127.0.0.1 --port 8000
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

## Auth API endpoints

- `POST /api/auth/register`
  - Body: `{ "firstName", "lastName", "email", "password" }`
- `POST /api/auth/login`
  - Body: `{ "email", "password" }`
- `POST /api/auth/social-login`
  - Body: `{ "provider": "google", "email" }`
- `POST /api/auth/verify-2fa`
  - Body: `{ "pendingAuthId", "code" }`
- `POST /api/auth/resend-2fa`
  - Body: `{ "pendingAuthId" }`
- `POST /api/auth/forgot-password/request-code`
  - Body: `{ "email" }`
- `POST /api/auth/forgot-password/verify-code`
  - Body: `{ "email", "code" }`
- `POST /api/auth/forgot-password/reset`
  - Body: `{ "email", "code", "newPassword" }`
- `POST /api/auth/logout`
  - Header: `Authorization: Bearer <token>`
- `GET /api/auth/me`
  - Header: `Authorization: Bearer <token>`

## Scenario1-r API endpoints

- `GET /api/scenario1-r/demo-options`
  - Returns curated demo dataset cards for trigger screen.
- `POST /api/scenario1-r/workflows`
  - Body: `{ "scenarioInput": {...}, "createdBy"?, "playbackSpeed"? }`
  - Creates a persisted scenario1 workflow state in SQLite.
- `GET /api/scenario1-r/workflows`
  - Query: `mine_only` (default `true`)
- `GET /api/scenario1-r/workflows/{workflow_id}`
  - Full workflow state snapshot for all scenario1 components.
- `GET /api/scenario1-r/workflows/{workflow_id}/orchestra`
  - Returns orchestra screen state: agents, phases, timeline, copilot, communications, predictions, anomalies, autonomous mode, self-healing.
- `GET /api/scenario1-r/workflows/{workflow_id}/approval`
  - Returns decision, approval request, and recovery plan data.
- `POST /api/scenario1-r/workflows/{workflow_id}/approval`
  - Body: `{ "approverName", "decision": "APPROVE|REJECT", "selectedOptionId"?, "comments"? }`
- `GET /api/scenario1-r/workflows/{workflow_id}/execution`
  - Returns execution view state.
- `POST /api/scenario1-r/workflows/{workflow_id}/execution/advance`
  - Advances execution steps and timeline incrementally.
- `POST /api/scenario1-r/workflows/{workflow_id}/execution/complete`
  - Force-completes workflow and generates final output (useful for demos/tests).
- `GET /api/scenario1-r/workflows/{workflow_id}/results`
  - Returns results dashboard payload including output artifacts and agentic summaries.
- `POST /api/scenario1-r/workflows/{workflow_id}/copilot/message`
  - Body: `{ "message": "..." }`
- `POST /api/scenario1-r/workflows/{workflow_id}/autonomous-mode`
  - Body: `{ "enabled": true|false }`
- `POST /api/scenario1-r/workflows/{workflow_id}/self-healing/trigger`
  - Body: `{ "capabilityId": "cap-001" }`

## Scenario2-r API endpoints

- `GET /api/scenario2-r/demo-options`
- `POST /api/scenario2-r/workflows`
  - Body: `{ "changeRequest": {...}, "createdBy"? }`
- `GET /api/scenario2-r/workflows`
- `GET /api/scenario2-r/workflows/{workflow_id}`
- `POST /api/scenario2-r/workflows/{workflow_id}/screen/advance`
- `POST /api/scenario2-r/workflows/{workflow_id}/processing/start`
- `POST /api/scenario2-r/workflows/{workflow_id}/processing/advance`
- `POST /api/scenario2-r/workflows/{workflow_id}/approval/sign`
  - Body: `{ "approverName", "password", "mfaCode", "comments"? }`
- `GET /api/scenario2-r/workflows/{workflow_id}/results`

## Scenario3-r API endpoints

- `GET /api/scenario3-r/demo-options`
- `POST /api/scenario3-r/workflows`
  - Body: `{ "changeRequest": {...}, "createdBy"? }`
- `GET /api/scenario3-r/workflows`
- `GET /api/scenario3-r/workflows/{workflow_id}`
- `GET /api/scenario3-r/workflows/{workflow_id}/orchestration`
- `POST /api/scenario3-r/workflows/{workflow_id}/orchestration/step`
- `POST /api/scenario3-r/workflows/{workflow_id}/complete`
- `GET /api/scenario3-r/workflows/{workflow_id}/results`

## RAG API endpoints

- `POST /api/rag/documents`
  - Body: `{ "title", "content", "source"?, "scenarioType"?, "workflowId"?, "metadata"? }`
  - Ingests a document, chunks it, and stores chunks in SQLite for retrieval.
- `GET /api/rag/documents`
  - Query: `scenario_type?`, `workflow_id?`
  - Lists indexed documents for the authenticated user.
- `POST /api/rag/query`
  - Body: `{ "query", "topK"?, "scenarioType"?, "workflowId"?, "includeChunkText"? }`
  - Returns ranked retrieved chunks with scores and document metadata.

## Notes

- Password reset and MFA flows use 10-minute expiry windows.
- This demo backend uses a fixed OTP code `123456`.
- Scenario1 workflow state is persisted in SQLite table `scenario1_workflows`.
- Scenario2 workflow state is persisted in SQLite table `scenario2_workflows`.
- Scenario3 workflow state is persisted in SQLite table `scenario3_workflows`.
- RAG documents are persisted in `rag_documents` and chunked in `rag_chunks`.
- Routing is controller-based under `backend/controllers/`:
  - `auth_controller.py`
  - `scenario_controller.py`
  - `system_controller.py`
