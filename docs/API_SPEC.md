# DAYOS — REST API Specification

Base URL: `/api/v1`

## 1. Authentication & System
- `POST /api/v1/auth/register` — Register user & default workspace.
- `POST /api/v1/auth/login` — Authenticate and return JWT access token.
- `GET /api/v1/auth/me` — Retrieve active profile and workspace context.
- `GET /api/v1/system/health` — Service health check & uptime status.

## 2. Executive Dashboard & Overview
- `GET /api/v1/dashboard/overview` — Aggregated daily briefing, today's schedule, priority tasks, deadlines, weekly progress ring (68%), and financial snapshot.
- `GET /api/v1/dashboard/activity` — Recent activity feed across Gmail, Google Meet, and Expenses.

## 3. Work Management (Projects & Tasks)
- `GET /api/v1/projects` — List workspace projects (Lexacore, Exit Capsule, Hackathon, College).
- `POST /api/v1/projects` — Create new project.
- `GET /api/v1/projects/{id}` — Project details with tasks and progress.
- `GET /api/v1/tasks` — List tasks with filters (status, priority, project_id, due_date).
- `POST /api/v1/tasks` — Create task.
- `PATCH /api/v1/tasks/{id}` — Update task or toggle status (`is_completed`).
- `DELETE /api/v1/tasks/{id}` — Delete task.

## 4. Calendar & Meetings
- `GET /api/v1/calendar/events` — List calendar events by date range.
- `POST /api/v1/calendar/events` — Create calendar event.
- `GET /api/v1/meetings` — List past and upcoming meetings with summaries.
- `GET /api/v1/meetings/{id}` — Meeting detail with decisions and action items.

## 5. Personal Finance & Khata Book
- `GET /api/v1/finance/summary` — Monthly expense total, income, savings, budget used %.
- `GET /api/v1/finance/transactions` — List transactions with pagination and category filter.
- `POST /api/v1/finance/transactions` — Record new income or expense (integer paise).
- `GET /api/v1/finance/khata` — List active loans (money lent / borrowed) with balance.
- `POST /api/v1/finance/khata` — Create new Khata loan entry.
- `POST /api/v1/finance/khata/{id}/settle` — Record partial or full settlement.

## 6. AI Executive & Orchestrator
- `POST /api/v1/ai/chat` — Send query to Executive Orchestrator (returns reply + proposed actions).
- `GET /api/v1/ai/actions/pending` — List pending actions awaiting user approval.
- `POST /api/v1/ai/actions/{id}/approve` — Approve and execute pending action.
- `POST /api/v1/ai/actions/{id}/reject` — Reject pending action.

## 7. Automations & Integrations
- `GET /api/v1/automations` — List configured workflows.
- `POST /api/v1/automations` — Create new trigger-condition-action rule.
- `POST /api/v1/automations/{id}/trigger` — Manually execute automation rule.
- `GET /api/v1/integrations` — Status of connected services (Google, WhatsApp, GitHub).

## 8. Mobile Synchronisation
- `POST /api/v1/sync/push` — Batch push dirty offline records from Android Room.
- `GET /api/v1/sync/pull` — Pull canonical updates since last client sync cursor.

