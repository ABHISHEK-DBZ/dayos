# DAYOS — System Architecture Specification

## 1. High-Level Architecture Overview

DAYOS is engineered as a resilient, modular monolith paired with dedicated background task processing, an offline-first native Android client, and a responsive web application.

```
                      ┌──────────────────────────────────────┐
                      │              DAYOS USERS             │
                      └──────────────────┬───────────────────┘
                                         │
                 ┌───────────────────────┴───────────────────────┐
                 │                                               │
      ┌──────────▼──────────┐                         ┌──────────▼──────────┐
      │  Web App (Next.js)  │                         │ Android App (Kotlin)│
      │  React, TypeScript, │                         │ Jetpack Compose,    │
      │  Tailwind, Radix UI │                         │ Room DB, WorkManager│
      └──────────┬──────────┘                         └──────────┬──────────┘
                 │                                               │
                 │              REST APIs & JSON                 │
                 └───────────────────────┬───────────────────────┘
                                         │
             ┌───────────────────────────▼───────────────────────────┐
             │                 FastAPI Backend Service               │
             │       (Authentication, RBAC, Domain Routers,          │
             │        AI Orchestrator, Automation Studio)            │
             └───────┬───────────────────┬───────────────────┬───────┘
                     │                   │                   │
         ┌───────────▼────────┐  ┌───────▼────────┐  ┌───────▼────────┐
         │ Relational DB      │  │ AI Gateway     │  │ Integrations   │
         │ SQLite (Local) /   │  │ Provider Adap- │  │ Google, MS,    │
         │ PostgreSQL+Supabase│  │ ters (Gemini,  │  │ Zoom, WhatsApp,│
         │ (Production)       │  │ OpenAI, Local) │  │ GitHub         │
         └────────────────────┘  └────────────────┘  └────────────────┘
```

## 2. Monorepo Organization

The project employs a structured monorepo layout:
- `apps/web`: Next.js 14+ application housing the public marketing experience and the authenticated executive workspace.
- `apps/android`: Native Android application built with Kotlin, Jetpack Compose, Room database, and WorkManager.
- `backend/app`: FastAPI application containing domain routers, models, schemas, AI agents, automations, and external integrations.
- `packages/shared-types`: Canonical TypeScript models shared across web and frontend tooling.
- `packages/api-contracts`: OpenAPI schema definitions and typed API client interfaces.
- `packages/design-tokens`: Shared color tokens, typography scales, spacing units, and radius variables.
- `docs/`: Comprehensive architecture, product, security, and integration documentation.

## 3. Data Flow & Communication Patterns

### 3.1 Synchronous Ingress (REST API)
- Client requests authenticate via Bearer JWT tokens.
- Every endpoint resolves the caller's active `workspace_id`.
- SQLAlchemy query filters strictly enforce `workspace_id` scoping to prevent cross-tenant access.

### 3.2 AI Orchestrator Execution Flow
1. User submits an instruction via typed chat or voice transcript.
2. The `ExecutiveOrchestrator` determines user intent and delegates to one or more of 10 Specialist Agents.
3. Specialist Agents inspect schema definitions and construct a structured execution plan.
4. If an action mutates external or sensitive state (e.g. sending messages, financial transfers, deleting data), the Orchestrator emits an `ApprovalRequest` record with status `PENDING`.
5. The user reviews the action preview in web or mobile UI and confirms or rejects it.
6. Upon approval, the agent executes the authorized tool, records an audit log entry, and returns verifiable evidence.

### 3.3 Asynchronous Workflows & Automations
- Triggers (e.g., `TASK_OVERDUE`, `EMAIL_RECEIVED`) are evaluated against active automation rules.
- Condition engine evaluates boolean logic trees (sender, priority, tags, thresholds).
- Actions are scheduled with idempotent execution keys and recorded in `automation_runs`.

### 3.4 Android Offline Sync Architecture
- Android writes changes immediately to local Room tables with sync metadata (`dirty = true`, `client_updated_at`).
- `SyncWorker` (WorkManager) periodically sends batch deltas to `/api/v1/sync/push`.
- Server performs conflict resolution: last-write-wins based on verified server timestamp, with rejection of stale concurrent modifications.
- Server returns canonical updates; Android updates Room and clears dirty flags.

## 4. Key Architectural Decisions (ADRs)

- **ADR-001: Modular Monolith vs Microservices**: Selected a modular monolith to maximize velocity, simplify transactions across relational entities, and maintain atomic integrity across projects, tasks, and finances.
- **ADR-002: Dual Database Support (SQLite + PostgreSQL)**: Core database connection layer supports zero-dependency SQLite for immediate local development and testing, with full PostgreSQL + pgvector support for cloud deployment.
- **ADR-003: Integer Minor Units for Monetary Values**: All currency figures (INR/USD) are strictly represented as 64-bit integer minor units (paise/cents) to eliminate IEEE 754 floating-point inaccuracies.
- **ADR-004: Strict Human-in-the-Loop for Privileged Actions**: AI agents are forbidden from executing destructive or external actions autonomously without an explicit approval lifecycle.

