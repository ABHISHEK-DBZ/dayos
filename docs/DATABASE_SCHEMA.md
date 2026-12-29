# DAYOS — Database Schema Specification

## 1. Relational Entity Overview

All tables enforce UUID primary keys, UTC timestamps (`created_at`, `updated_at`), and `workspace_id` foreign keys for tenant isolation.

```mermaid
erDiagram
    WORKSPACES ||--o{ USERS : owns
    WORKSPACES ||--o{ PROJECTS : contains
    PROJECTS ||--o{ TASKS : groups
    WORKSPACES ||--o{ CALENDAR_EVENTS : schedules
    CALENDAR_EVENTS ||--o{ MEETINGS : produces
    WORKSPACES ||--o{ CONTACTS : manages
    CONTACTS ||--o{ KHATA_LOANS : associates
    WORKSPACES ||--o{ FINANCIAL_ACCOUNTS : tracks
    FINANCIAL_ACCOUNTS ||--o{ TRANSACTIONS : logs
    WORKSPACES ||--o{ KHATA_LOANS : records
    KHATA_LOANS ||--o{ KHATA_SETTLEMENTS : settles
    WORKSPACES ||--o{ AUTOMATIONS : configures
    WORKSPACES ||--o{ AI_ACTIONS : logs
```

---

## 2. Domain Schemas

### 2.1 Identity & Tenancy
- **`users`**
  - `id`: UUID (Primary Key)
  - `email`: VARCHAR(255) UNIQUE NOT NULL
  - `hashed_password`: VARCHAR(255) NOT NULL
  - `full_name`: VARCHAR(255) NOT NULL
  - `avatar_url`: VARCHAR(1024)
  - `created_at`: TIMESTAMPTZ NOT NULL
  - `updated_at`: TIMESTAMPTZ NOT NULL

- **`workspaces`**
  - `id`: UUID (Primary Key)
  - `owner_id`: UUID REFERENCES `users(id)`
  - `name`: VARCHAR(255) NOT NULL
  - `slug`: VARCHAR(100) UNIQUE NOT NULL
  - `created_at`: TIMESTAMPTZ NOT NULL

- **`workspace_members`**
  - `id`: UUID (Primary Key)
  - `workspace_id`: UUID REFERENCES `workspaces(id)`
  - `user_id`: UUID REFERENCES `users(id)`
  - `role`: VARCHAR(50) NOT NULL ('OWNER', 'ADMIN', 'MEMBER')

---

### 2.2 Work & Projects
- **`projects`**
  - `id`: UUID (Primary Key)
  - `workspace_id`: UUID REFERENCES `workspaces(id)`
  - `title`: VARCHAR(255) NOT NULL
  - `description`: TEXT
  - `category`: VARCHAR(50) NOT NULL ('COLLEGE', 'HACKATHON', 'STARTUP', 'PERSONAL')
  - `status`: VARCHAR(50) NOT NULL ('PLANNING', 'ACTIVE', 'PAUSED', 'COMPLETED')
  - `color`: VARCHAR(50)
  - `deadline`: TIMESTAMPTZ
  - `created_at`: TIMESTAMPTZ NOT NULL

- **`tasks`**
  - `id`: UUID (Primary Key)
  - `workspace_id`: UUID REFERENCES `workspaces(id)`
  - `project_id`: UUID REFERENCES `projects(id)` NULLABLE
  - `title`: VARCHAR(255) NOT NULL
  - `description`: TEXT
  - `status`: VARCHAR(50) NOT NULL ('TODO', 'IN_PROGRESS', 'REVIEW', 'DONE')
  - `priority`: VARCHAR(50) NOT NULL ('LOW', 'MEDIUM', 'HIGH', 'URGENT')
  - `due_date`: TIMESTAMPTZ
  - `estimated_minutes`: INTEGER
  - `is_completed`: BOOLEAN DEFAULT FALSE
  - `source`: VARCHAR(50) DEFAULT 'MANUAL' ('MANUAL', 'AI', 'EMAIL', 'MEETING')
  - `created_at`: TIMESTAMPTZ NOT NULL

---

### 2.3 Calendar & Meetings
- **`calendar_events`**
  - `id`: UUID (Primary Key)
  - `workspace_id`: UUID REFERENCES `workspaces(id)`
  - `project_id`: UUID REFERENCES `projects(id)` NULLABLE
  - `title`: VARCHAR(255) NOT NULL
  - `description`: TEXT
  - `event_type`: VARCHAR(50) NOT NULL ('CLASS', 'MEETING', 'HACKATHON', 'FOCUS', 'PERSONAL')
  - `start_time`: TIMESTAMPTZ NOT NULL
  - `end_time`: TIMESTAMPTZ NOT NULL
  - `location`: VARCHAR(255)
  - `meet_url`: VARCHAR(1024)
  - `is_all_day`: BOOLEAN DEFAULT FALSE
  - `created_at`: TIMESTAMPTZ NOT NULL

- **`meetings`**
  - `id`: UUID (Primary Key)
  - `workspace_id`: UUID REFERENCES `workspaces(id)`
  - `event_id`: UUID REFERENCES `calendar_events(id)` NULLABLE
  - `title`: VARCHAR(255) NOT NULL
  - `platform`: VARCHAR(50) ('GOOGLE_MEET', 'ZOOM', 'DISCORD', 'IN_PERSON')
  - `summary`: TEXT
  - `decisions`: JSONB
  - `action_items`: JSONB
  - `transcript_url`: VARCHAR(1024)
  - `created_at`: TIMESTAMPTZ NOT NULL

---

### 2.4 Personal Finance & Khata Book
- **`financial_accounts`**
  - `id`: UUID (Primary Key)
  - `workspace_id`: UUID REFERENCES `workspaces(id)`
  - `name`: VARCHAR(255) NOT NULL ('HDFC Bank', 'Cash Wallet', 'UPI Reserve')
  - `account_type`: VARCHAR(50) NOT NULL ('BANK', 'CASH', 'WALLET', 'CREDIT')
  - `balance_minor`: BIGINT NOT NULL DEFAULT 0 (Paise: ₹1 = 100 paise)
  - `currency`: VARCHAR(10) NOT NULL DEFAULT 'INR'
  - `created_at`: TIMESTAMPTZ NOT NULL

- **`transactions`**
  - `id`: UUID (Primary Key)
  - `workspace_id`: UUID REFERENCES `workspaces(id)`
  - `account_id`: UUID REFERENCES `financial_accounts(id)`
  - `project_id`: UUID REFERENCES `projects(id)` NULLABLE
  - `transaction_type`: VARCHAR(50) NOT NULL ('INCOME', 'EXPENSE', 'TRANSFER')
  - `category`: VARCHAR(100) NOT NULL ('Food', 'Travel', 'College', 'Project', 'Software', 'Other')
  - `amount_minor`: BIGINT NOT NULL (Positive integer in paise)
  - `description`: VARCHAR(500) NOT NULL
  - `transaction_date`: TIMESTAMPTZ NOT NULL
  - `created_at`: TIMESTAMPTZ NOT NULL

- **`khata_loans`**
  - `id`: UUID (Primary Key)
  - `workspace_id`: UUID REFERENCES `workspaces(id)`
  - `contact_name`: VARCHAR(255) NOT NULL ('Rohan', 'Aman', 'Priya')
  - `direction`: VARCHAR(50) NOT NULL ('LENT', 'BORROWED')
  - `amount_minor`: BIGINT NOT NULL
  - `settled_amount_minor`: BIGINT NOT NULL DEFAULT 0
  - `status`: VARCHAR(50) NOT NULL ('PENDING', 'PARTIALLY_SETTLED', 'SETTLED')
  - `due_date`: TIMESTAMPTZ
  - `notes`: TEXT
  - `created_at`: TIMESTAMPTZ NOT NULL

- **`khata_settlements`**
  - `id`: UUID (Primary Key)
  - `loan_id`: UUID REFERENCES `khata_loans(id)`
  - `amount_minor`: BIGINT NOT NULL
  - `settlement_date`: TIMESTAMPTZ NOT NULL
  - `notes`: TEXT

---

### 2.5 CRM & Contacts
- **`contacts`**
  - `id`: UUID (Primary Key)
  - `workspace_id`: UUID REFERENCES `workspaces(id)`
  - `name`: VARCHAR(255) NOT NULL
  - `email`: VARCHAR(255)
  - `phone`: VARCHAR(50)
  - `organization`: VARCHAR(255)
  - `role`: VARCHAR(255)
  - `category`: VARCHAR(50) ('COLLEGE', 'PROFESSIONAL', 'HACKATHON', 'FRIEND')
  - `notes`: TEXT
  - `last_contacted_at`: TIMESTAMPTZ
  - `next_followup_date`: TIMESTAMPTZ
  - `created_at`: TIMESTAMPTZ NOT NULL

---

### 2.6 AI Orchestrator & Approvals
- **`ai_conversations`**
  - `id`: UUID (Primary Key)
  - `workspace_id`: UUID REFERENCES `workspaces(id)`
  - `title`: VARCHAR(255) NOT NULL
  - `created_at`: TIMESTAMPTZ NOT NULL

- **`ai_messages`**
  - `id`: UUID (Primary Key)
  - `conversation_id`: UUID REFERENCES `ai_conversations(id)`
  - `role`: VARCHAR(50) NOT NULL ('USER', 'ASSISTANT', 'SYSTEM', 'TOOL')
  - `content`: TEXT NOT NULL
  - `metadata`: JSONB
  - `created_at`: TIMESTAMPTZ NOT NULL

- **`ai_actions`**
  - `id`: UUID (Primary Key)
  - `workspace_id`: UUID REFERENCES `workspaces(id)`
  - `agent_name`: VARCHAR(100) NOT NULL
  - `action_type`: VARCHAR(100) NOT NULL
  - `parameters`: JSONB NOT NULL
  - `status`: VARCHAR(50) NOT NULL ('PROPOSED', 'APPROVED', 'REJECTED', 'EXECUTED', 'FAILED')
  - `requires_approval`: BOOLEAN DEFAULT TRUE
  - `created_at`: TIMESTAMPTZ NOT NULL

---

### 2.7 Automations & Audit Logs
- **`automations`**
  - `id`: UUID (Primary Key)
  - `workspace_id`: UUID REFERENCES `workspaces(id)`
  - `name`: VARCHAR(255) NOT NULL
  - `trigger_type`: VARCHAR(100) NOT NULL
  - `trigger_config`: JSONB NOT NULL
  - `conditions`: JSONB NOT NULL
  - `action_type`: VARCHAR(100) NOT NULL
  - `action_config`: JSONB NOT NULL
  - `is_active`: BOOLEAN DEFAULT TRUE
  - `created_at`: TIMESTAMPTZ NOT NULL

- **`audit_logs`**
  - `id`: UUID (Primary Key)
  - `workspace_id`: UUID REFERENCES `workspaces(id)`
  - `actor_type`: VARCHAR(50) NOT NULL ('USER', 'AI_AGENT', 'AUTOMATION')
  - `action`: VARCHAR(255) NOT NULL
  - `target_entity`: VARCHAR(100) NOT NULL
  - `target_id`: UUID
  - `payload`: JSONB
  - `created_at`: TIMESTAMPTZ NOT NULL

