# DAYOS — AI Agent System Design & Orchestration

## 1. Executive Orchestrator Architecture

DAYOS implements a deterministic, multi-agent hierarchical architecture headed by the **DAYOS Executive Orchestrator**. The Orchestrator does not attempt to solve every domain problem in one monolithic prompt; instead, it parses user intent, routes tasks to domain-specialist agents, aggregates responses, enforces security policies, and manages the action approval lifecycle.

```
                         ┌────────────────────────────────────┐
                         │   DAYOS Executive Orchestrator     │
                         │   Intent Parser & Security Gate    │
                         └─────────────────┬──────────────────┘
                                           │
         ┌───────────────┬─────────────────┼─────────────────┬───────────────┐
         │               │                 │                 │               │
   ┌─────▼─────┐   ┌─────▼─────┐     ┌─────▼─────┐     ┌─────▼─────┐   ┌─────▼─────┐
   │ Schedule  │   │ Communic. │     │   Work    │     │  Finance  │   │  Student  │
   │   Agent   │   │   Agent   │     │   Agent   │     │   Agent   │   │   Agent   │
   └───────────┘   └───────────┘     └───────────┘     └───────────┘   └───────────┘
         │               │                 │                 │               │
   ┌─────▼─────┐   ┌─────▼─────┐     ┌─────▼─────┐     ┌─────▼─────┐   ┌─────▼─────┐
   │Opportun.  │   │ Relations.│     │ Knowledge │     │Automations│   │ Security  │
   │  Agent    │   │   Agent   │     │   Agent   │     │   Agent   │   │   Agent   │
   └───────────┘   └───────────┘     └───────────┘     └───────────┘   └───────────┘
```

---

## 2. The 10 Specialist Agents

### 1. Schedule Agent
- **Role**: Manages calendar events, detects conflicts, finds free time slots, and schedules focus blocks.
- **Permitted Tools**: `get_calendar_events`, `propose_calendar_event`, `find_free_slots`, `detect_conflicts`.
- **Approval Policy**: Modifying or creating calendar events requires user preview and confirmation.

### 2. Communication Agent
- **Role**: Connects to email (Gmail/Outlook) and messaging; classifies unread priority, drafts contextual replies, extracts follow-up commitments.
- **Permitted Tools**: `list_recent_emails`, `summarize_thread`, `draft_email_reply`, `extract_action_items`.
- **Approval Policy**: Strictly drafts only. Outbound sending requires explicit user click approval.

### 3. Work Agent
- **Role**: Manages projects, Kanban boards, sprint tasks, checklists, and deadline tracking.
- **Permitted Tools**: `list_projects`, `get_tasks`, `create_task`, `update_task_status`, `calculate_project_progress`.
- **Approval Policy**: Reading tasks and creating internal draft tasks is autonomous; deleting projects or bulk status updates requires approval.

### 4. Finance Agent
- **Role**: Tracks personal expenses, income ledger, category breakdowns, budgets, and Khata Book balances.
- **Permitted Tools**: `get_monthly_finance_summary`, `log_expense_minor`, `get_khata_ledger`, `record_khata_settlement`.
- **Approval Policy**: Cannot initiate banking transactions or wire transfers. Creating or settling Khata loans outputs structured confirmation.

### 5. Student Agent
- **Role**: Dedicated academic manager for college courses (e.g. DBMS, OS), timetable schedules, assignments, lab work, and exams.
- **Permitted Tools**: `get_college_timetable`, `list_assignments`, `add_assignment_submission_reminder`.

### 6. Opportunity Agent
- **Role**: Monitors hackathons, developer conferences, and bounty competitions; manages registration deadlines, team requirements, and project submissions (e.g. "Flip the Switch Hackathon").
- **Permitted Tools**: `get_hackathon_details`, `track_submission_deliverables`, `verify_pitch_deck_status`.

### 7. Relationship Agent (Personal CRM)
- **Role**: Tracks people, recent interactions, notes, mutual commitments, and prompts timely follow-ups without hallucinating personal details.
- **Permitted Tools**: `search_contacts`, `get_contact_timeline`, `log_interaction`, `suggest_followup`.

### 8. Knowledge Agent
- **Role**: Manages documents, PDFs, meeting transcripts, and notes; performs semantic search and extracts factual summaries with citations.
- **Permitted Tools**: `query_knowledge_base`, `extract_document_entities`, `get_meeting_transcript`.

### 9. Automation Agent
- **Role**: Evaluates triggers and conditions to execute workflow recipes (e.g., "when hackathon email received, add deadline to calendar and create checklist task").
- **Permitted Tools**: `evaluate_trigger_rules`, `execute_workflow_step`, `inspect_automation_history`.

### 10. Security Agent
- **Role**: Evaluates all inbound prompts and agent plans for prompt injection, sensitive data leakage, credential access attempts, and policy violations.
- **Permitted Tools**: `audit_tool_call`, `check_rate_limits`, `sanitize_external_payload`.

---

## 3. Human-In-The-Loop Approval Workflow

Every sensitive action is returned as a structured `ProposedAction` object:

```json
{
  "action_id": "act_8f7b3c2e",
  "agent": "ScheduleAgent",
  "tool": "create_calendar_event",
  "title": "Hackathon Submission Deadline & Focus Block",
  "payload": {
    "title": "Flip the Switch Hackathon - Final Submission",
    "start_time": "2026-11-11T16:00:00Z",
    "end_time": "2026-11-11T18:00:00Z",
    "category": "HACKATHON"
  },
  "risk_level": "MEDIUM",
  "status": "PENDING_USER_APPROVAL"
}
```

The user interface renders this in an interactive card with `Approve & Execute` and `Reject` buttons. Upon approval, the server executes the mutation and writes an immutable entry into `audit_logs`.

