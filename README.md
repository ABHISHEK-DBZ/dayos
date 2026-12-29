# DAYOS — Your Life. Your Work. One Intelligence.

> Personal AI Executive Operating System unifying schedule, calendar, email, CRM, projects, college, hackathons, finances, Khata Book, and intelligent multi-agent automation.

---

## Architecture & System Overview

- **Web Application**: Next.js 14+ (App Router), React, TypeScript, Tailwind CSS, Lucide icons, dark-first premium theme matching the design specifications.
- **Android Application**: Native Kotlin, Jetpack Compose, Material 3, Room local database, WorkManager offline synchronization, and bottom navigation with quick capture FAB.
- **Backend API**: Python 3.12+, FastAPI, SQLAlchemy 2.0 (async), Pydantic v2 schemas, JWT authentication, and modular domain architecture.
- **AI Orchestrator**: Hierarchical Executive Orchestrator coordinating 10 specialist agents with tool calling schemas and human-in-the-loop approval gates.
- **Automation Studio**: Visual trigger-condition-action workflow runner.
- **Financial Engine**: Exact integer minor unit (paise) ledger, category analytics, and digital Khata Book.

---

## Directory Layout

```
dayos/
├── apps/
│   ├── web/                    # Next.js web application (Marketing + Dashboard)
│   └── android/                # Native Kotlin / Jetpack Compose Android app
├── backend/
│   ├── app/
│   │   ├── api/                # FastAPI router endpoints
│   │   ├── auth/               # Authentication, password hashing, JWT
│   │   ├── core/               # Configuration & security
│   │   ├── database/           # Engine, sessions, seed data
│   │   ├── models/             # SQLAlchemy ORM models
│   │   ├── schemas/            # Pydantic v2 schemas
│   │   ├── agents/             # 10 Specialist AI Agents & Orchestrator
│   │   ├── automations/        # Trigger-Condition-Action engine
│   │   ├── integrations/       # Google, Microsoft, Zoom, WhatsApp, GitHub
│   │   └── main.py             # FastAPI entry point
│   ├── migrations/             # Alembic migration environment
│   ├── tests/                  # Pytest automated test suite
│   └── requirements.txt
├── packages/
│   ├── api-contracts/          # TypeScript API contracts
│   ├── design-tokens/          # Shared design tokens & color palette
│   └── shared-types/           # Shared TypeScript interfaces
├── docs/                       # Complete PRD & technical documentation
├── .env.example
├── docker-compose.yml
└── README.md
```

---

## Quickstart Guide

### 1. Backend Setup (FastAPI & SQLite / PostgreSQL)

```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
# source venv/bin/activate

pip install -r requirements.txt

# Run the backend (uses SQLite out-of-the-box with initial seed data)
uvicorn app.main:app --reload --port 8000
```
- API Docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/api/v1/system/health`

### 2. Web Application Setup (Next.js)

```bash
cd apps/web
npm install
npm run dev
```
- Web Application: `http://localhost:3000`
- Marketing Landing Page: `http://localhost:3000`
- Authenticated Dashboard: `http://localhost:3000/dashboard`

### 3. Native Android Setup

1. Open `apps/android` in Android Studio (Ladybug / Hedgehog or newer).
2. Sync project with Gradle files.
3. Run on an Android emulator or physical device running Android 8.0+ (API 26+).

### 4. Running Backend Tests

```bash
cd backend
pytest
```

