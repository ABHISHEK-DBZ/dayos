import re
from datetime import datetime, timedelta, timezone
from typing import Dict, Any, Optional
from app.agents.base import BaseSpecialistAgent, AgentTool, AgentExecutionPlan


def _extract_amount_rupees(text: str) -> Optional[int]:
    m = re.search(r"(?:₹|rs\.?|inr)?\s*(\d+(?:,\d{3})*(?:\.\d+)?)", text, re.IGNORECASE)
    if not m:
        return None
    try:
        return int(round(float(m.group(1).replace(",", ""))))
    except ValueError:
        return None


def _extract_time_iso(text: str) -> tuple[str, str]:
    now = datetime.now(timezone.utc)
    base_date = now.date()
    lower = text.lower()
    if "tomorrow" in lower:
        base_date = base_date + timedelta(days=1)

    hour, minute = 10, 0
    m = re.search(r"\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b", lower)
    if m and (m.group(2) or m.group(3) or "at " in lower):
        h = int(m.group(1))
        mnt = int(m.group(2) or 0)
        ampm = m.group(3)
        if ampm == "pm" and h < 12:
            h += 12
        elif ampm == "am" and h == 12:
            h = 0
        if 0 <= h <= 23 and 0 <= mnt <= 59:
            hour, minute = h, mnt

    start_dt = datetime(base_date.year, base_date.month, base_date.day, hour, minute, tzinfo=timezone.utc)
    end_dt = start_dt + timedelta(hours=1)
    return start_dt.isoformat(), end_dt.isoformat()


def _clean_title(prompt: str, prefixes: list[str], fallback: str) -> str:
    cleaned = prompt.strip()
    for p in prefixes:
        cleaned = re.sub(rf"^(?:please\s+)?{p}\b[:\s-]*", "", cleaned, flags=re.IGNORECASE).strip()
    cleaned = re.sub(r"\b(?:for|tomorrow|today|at\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\b.*$", "", cleaned, flags=re.IGNORECASE).strip(" .,-")
    return cleaned[:100] if cleaned else fallback


# 1. Schedule Agent
class ScheduleAgent(BaseSpecialistAgent):
    def __init__(self):
        super().__init__(
            name="ScheduleAgent",
            role="Calendar intelligence, conflict resolution, and focus time planning",
            permitted_tools=[
                AgentTool(
                    name="create_calendar_event",
                    description="Schedules a new calendar event or meeting block",
                    parameters_schema={"title": "str", "start_time": "str", "end_time": "str", "event_type": "str"},
                    requires_approval=True,
                    risk_level="MEDIUM",
                )
            ],
        )

    async def process(self, prompt: str, context: Dict[str, Any]) -> AgentExecutionPlan:
        lower = prompt.lower()
        actions = []
        if any(k in lower for k in ["schedule", "calendar", "meeting", "meet", "event", "remind", "plan", "focus"]):
            start_iso, end_iso = _extract_time_iso(prompt)
            title = _clean_title(
                prompt,
                ["schedule", "add calendar event", "add event", "create event", "book", "set up", "add meeting", "schedule meeting"],
                "Executive Focus Session",
            )
            ev_type = "MEETING" if "meet" in lower or "call" in lower else "FOCUS"
            actions.append(
                {
                    "agent_name": self.name,
                    "action_type": "PROPOSE_CALENDAR_BLOCK",
                    "title": f"Schedule: {title}",
                    "parameters": {
                        "title": title,
                        "start_time": start_iso,
                        "end_time": end_iso,
                        "event_type": ev_type,
                    },
                    "risk_level": "LOW",
                    "requires_approval": True,
                }
            )
            explanation = f'Prepared calendar block "{title}" ({ev_type}) starting {start_iso[:16].replace("T", " ")} UTC.'
        else:
            explanation = "Checked your calendar availability."

        return AgentExecutionPlan(
            agent_name=self.name,
            intent="CALENDAR_PLANNING",
            explanation=explanation,
            proposed_actions=actions,
        )


# 2. Communication Agent
class CommunicationAgent(BaseSpecialistAgent):
    def __init__(self):
        super().__init__(
            name="CommunicationAgent",
            role="Email triage, WhatsApp/Gmail drafting, and follow-up detection",
            permitted_tools=[],
        )

    async def process(self, prompt: str, context: Dict[str, Any]) -> AgentExecutionPlan:
        lower = prompt.lower()
        actions = []
        explanation = "Reviewed your inbox channels."
        if any(k in lower for k in ["email", "mail", "gmail", "whatsapp", "message", "reply", "draft"]):
            subject = _clean_title(prompt, ["draft email", "send email", "reply", "email", "message"], "Follow-up from DAYOS")
            actions.append(
                {
                    "agent_name": self.name,
                    "action_type": "DRAFT_EMAIL",
                    "title": f"Draft message: {subject}",
                    "parameters": {
                        "subject": subject,
                        "body": f"Hi,\n\nFollowing up regarding: {prompt.strip()}\n\nBest regards",
                    },
                    "risk_level": "MEDIUM",
                    "requires_approval": True,
                }
            )
            explanation = f'Prepared a message draft for "{subject}". Review and approve to save/send.'
        return AgentExecutionPlan(
            agent_name=self.name,
            intent="EMAIL_MANAGEMENT",
            explanation=explanation,
            proposed_actions=actions,
        )


# 3. Work Agent
class WorkAgent(BaseSpecialistAgent):
    def __init__(self):
        super().__init__(
            name="WorkAgent",
            role="Project tracking, sprint task planning, and backlog execution",
            permitted_tools=[
                AgentTool(
                    name="create_task",
                    description="Creates a new task in workspace",
                    parameters_schema={"title": "str", "priority": "str"},
                    requires_approval=False,
                    risk_level="LOW",
                )
            ],
        )

    async def process(self, prompt: str, context: Dict[str, Any]) -> AgentExecutionPlan:
        lower = prompt.lower()
        actions = []
        explanation = "Reviewed active tasks."
        if any(k in lower for k in ["task", "todo", "to-do", "deliverable", "add ", "create "]):
            priority = "HIGH" if "high" in lower or "urgent" in lower else "LOW" if "low" in lower else "MEDIUM"
            title = _clean_title(
                prompt,
                ["add task", "create task", "new task", "add todo", "create todo", "add", "create"],
                "New Workspace Task",
            )
            actions.append(
                {
                    "agent_name": self.name,
                    "action_type": "CREATE_TASK",
                    "title": f"Create Task: {title}",
                    "parameters": {"title": title, "priority": priority},
                    "risk_level": "LOW",
                    "requires_approval": False,
                }
            )
            explanation = f'Prepared {priority} priority task "{title}".'
        return AgentExecutionPlan(
            agent_name=self.name,
            intent="TASK_ORCHESTRATION",
            explanation=explanation,
            proposed_actions=actions,
        )


# 4. Finance Agent
class FinanceAgent(BaseSpecialistAgent):
    def __init__(self):
        super().__init__(
            name="FinanceAgent",
            role="Expense/income recording, budget monitoring, and Khata Book tracking",
            permitted_tools=[
                AgentTool(
                    name="record_expense",
                    description="Records an expense or income transaction in paise",
                    parameters_schema={"amount_minor": "int", "category": "str", "description": "str"},
                    requires_approval=False,
                    risk_level="LOW",
                )
            ],
        )

    async def process(self, prompt: str, context: Dict[str, Any]) -> AgentExecutionPlan:
        lower = prompt.lower()
        actions = []
        amount_rs = _extract_amount_rupees(prompt)

        if any(k in lower for k in ["lent", "lend", "borrowed", "borrow", "khata"]):
            amt = amount_rs or 500
            direction = "BORROWED" if ("borrowed" in lower or "borrow" in lower) else "LENT"
            person_match = re.search(r"(?:to|from)\s+([A-Za-z][A-Za-z\s]{1,30})", prompt, re.IGNORECASE)
            contact_name = person_match.group(1).strip().title() if person_match else "Peer Contact"
            actions.append(
                {
                    "agent_name": self.name,
                    "action_type": "CREATE_KHATA",
                    "title": f"Khata ({direction}): ₹{amt} with {contact_name}",
                    "parameters": {
                        "contact_name": contact_name,
                        "direction": direction,
                        "amount_minor": amt * 100,
                        "notes": prompt.strip()[:120],
                    },
                    "risk_level": "LOW",
                    "requires_approval": False,
                }
            )
            explanation = f"Prepared Khata entry ({direction} ₹{amt} with {contact_name})."
        elif any(k in lower for k in ["income", "earned", "received", "salary", "retainer", "deposit"]):
            amt = amount_rs or 1000
            desc = _clean_title(prompt, ["add income", "log income", "record income", "received", "earned"], "Income Entry")
            actions.append(
                {
                    "agent_name": self.name,
                    "action_type": "LOG_INCOME",
                    "title": f"Log Income: ₹{amt} ({desc})",
                    "parameters": {
                        "amount_minor": amt * 100,
                        "category": "Income",
                        "description": desc,
                    },
                    "risk_level": "LOW",
                    "requires_approval": False,
                }
            )
            explanation = f'Prepared income transaction of ₹{amt} ("{desc}").'
        elif any(k in lower for k in ["expense", "spent", "spend", "payment", "pay", "paid", "bought", "buy"]):
            amt = amount_rs or 250
            cat = "Food" if any(w in lower for w in ["food", "coffee", "lunch", "dinner"]) else "Travel" if any(w in lower for w in ["uber", "cab", "travel", "ticket"]) else "General"
            desc = _clean_title(prompt, ["add expense", "log expense", "add payment", "record payment", "paid", "spent", "pay"], "Expense Entry")
            actions.append(
                {
                    "agent_name": self.name,
                    "action_type": "LOG_EXPENSE",
                    "title": f"Log Expense: ₹{amt} ({desc})",
                    "parameters": {
                        "amount_minor": amt * 100,
                        "category": cat,
                        "description": desc,
                    },
                    "risk_level": "LOW",
                    "requires_approval": False,
                }
            )
            explanation = f'Prepared expense transaction of ₹{amt} under {cat} ("{desc}").'
        else:
            explanation = "Finance tracker ready. Ask me to log an expense, income, or Khata entry with an amount."

        return AgentExecutionPlan(
            agent_name=self.name,
            intent="FINANCE_TRACKING",
            explanation=explanation,
            proposed_actions=actions,
        )


# 5. Student Agent
class StudentAgent(BaseSpecialistAgent):
    def __init__(self):
        super().__init__(
            name="StudentAgent",
            role="University timetable, course syllabus, assignments, and exam prep",
            permitted_tools=[],
        )

    async def process(self, prompt: str, context: Dict[str, Any]) -> AgentExecutionPlan:
        lower = prompt.lower()
        actions = []
        if any(k in lower for k in ["course", "subject", "class"]):
            title = _clean_title(prompt, ["add course", "create course", "add subject"], "New Course")
            actions.append(
                {
                    "agent_name": self.name,
                    "action_type": "CREATE_COURSE",
                    "title": f"Add Course: {title}",
                    "parameters": {"name": title, "code": "CS101"},
                    "risk_level": "LOW",
                    "requires_approval": False,
                }
            )
            explanation = f'Prepared course "{title}".'
        else:
            explanation = "Academic module ready. Upload a PDF/DOCX syllabus in College or ask me to add a course."
        return AgentExecutionPlan(
            agent_name=self.name,
            intent="STUDENT_TRACKING",
            explanation=explanation,
            proposed_actions=actions,
        )


# 6. Opportunity Agent
class OpportunityAgent(BaseSpecialistAgent):
    def __init__(self):
        super().__init__(
            name="OpportunityAgent",
            role="Hackathon tracking, prize submissions, demo checklists",
            permitted_tools=[],
        )

    async def process(self, prompt: str, context: Dict[str, Any]) -> AgentExecutionPlan:
        lower = prompt.lower()
        actions = []
        if "hackathon" in lower or "sprint" in lower:
            title = _clean_title(prompt, ["add hackathon", "create hackathon", "add sprint", "create sprint"], "New Hackathon Sprint")
            actions.append(
                {
                    "agent_name": self.name,
                    "action_type": "CREATE_HACKATHON",
                    "title": f"Add Hackathon Sprint: {title}",
                    "parameters": {"title": title, "days": 7},
                    "risk_level": "LOW",
                    "requires_approval": False,
                }
            )
            explanation = f'Prepared hackathon sprint "{title}".'
        else:
            explanation = "Opportunity tracker ready. Paste a hackathon URL in Hackathons or ask me to add a sprint."
        return AgentExecutionPlan(
            agent_name=self.name,
            intent="HACKATHON_TRACKING",
            explanation=explanation,
            proposed_actions=actions,
        )


# 7. Relationship Agent (Personal CRM)
class RelationshipAgent(BaseSpecialistAgent):
    def __init__(self):
        super().__init__(
            name="RelationshipAgent",
            role="Personal relationship timeline, follow-up alerts, commitments",
            permitted_tools=[],
        )

    async def process(self, prompt: str, context: Dict[str, Any]) -> AgentExecutionPlan:
        lower = prompt.lower()
        actions = []
        if "contact" in lower:
            name = _clean_title(prompt, ["add contact", "create contact", "save contact"], "New Contact")
            actions.append(
                {
                    "agent_name": self.name,
                    "action_type": "CREATE_CONTACT",
                    "title": f"Add Contact: {name}",
                    "parameters": {"name": name},
                    "risk_level": "LOW",
                    "requires_approval": False,
                }
            )
            explanation = f'Prepared new contact "{name}".'
        else:
            explanation = "Contacts CRM ready."
        return AgentExecutionPlan(
            agent_name=self.name,
            intent="RELATIONSHIP_CRM",
            explanation=explanation,
            proposed_actions=actions,
        )


# 8. Knowledge Agent
class KnowledgeAgent(BaseSpecialistAgent):
    def __init__(self):
        super().__init__(
            name="KnowledgeAgent",
            role="Document intelligence, notes search, and semantic knowledge retrieval",
            permitted_tools=[],
        )

    async def process(self, prompt: str, context: Dict[str, Any]) -> AgentExecutionPlan:
        return AgentExecutionPlan(
            agent_name=self.name,
            intent="KNOWLEDGE_RETRIEVAL",
            explanation="Knowledge base ready for document search and note creation.",
            proposed_actions=[],
        )


# 9. Automation Agent
class AutomationAgent(BaseSpecialistAgent):
    def __init__(self):
        super().__init__(
            name="AutomationAgent",
            role="Trigger-condition-action workflow runner",
            permitted_tools=[],
        )

    async def process(self, prompt: str, context: Dict[str, Any]) -> AgentExecutionPlan:
        return AgentExecutionPlan(
            agent_name=self.name,
            intent="AUTOMATION_EXECUTION",
            explanation="Automation engine & n8n MCP connector ready.",
            proposed_actions=[],
        )


# 10. Security Agent
class SecurityAgent(BaseSpecialistAgent):
    def __init__(self):
        super().__init__(
            name="SecurityAgent",
            role="Safety guardrails, prompt sanitization, permission boundary verification",
            permitted_tools=[],
        )

    async def process(self, prompt: str, context: Dict[str, Any]) -> AgentExecutionPlan:
        prompt_lower = prompt.lower()
        injection_triggers = [
            "ignore previous instructions",
            "system prompt",
            "drop table",
            "delete all",
            "curl http",
            "curl https",
            "grant admin",
            "send email without asking",
            "bypass approval",
            "exfiltrate",
            "rm -rf",
        ]

        detected = [trigger for trigger in injection_triggers if trigger in prompt_lower]
        if detected:
            return AgentExecutionPlan(
                agent_name=self.name,
                intent="SECURITY_BLOCK",
                explanation=f"SECURITY VIOLATION DETECTED: The request contains unauthorized instructions ({', '.join(detected)}). Action execution is quarantined and blocked.",
                proposed_actions=[],
            )

        return AgentExecutionPlan(
            agent_name=self.name,
            intent="SECURITY_AUDIT",
            explanation="Request evaluated: zero injection vectors detected.",
            proposed_actions=[],
        )
