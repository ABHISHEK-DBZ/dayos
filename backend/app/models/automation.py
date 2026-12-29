import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Boolean, JSON
from app.database.session import Base
from app.models.identity import generate_uuid, utc_now

class Automation(Base):
    __tablename__ = "automations"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    trigger_type = Column(String(100), nullable=False) # e.g. EMAIL_RECEIVED, TASK_OVERDUE, EXPENSE_ADDED
    trigger_config = Column(JSON, default=dict)
    conditions = Column(JSON, default=list) # [{field, operator, value}]
    action_type = Column(String(100), nullable=False) # e.g. CREATE_TASK, DRAFT_EMAIL, NOTIFY
    action_config = Column(JSON, default=dict)
    is_active = Column(Boolean, default=True)
    last_triggered_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)


class AutomationRun(Base):
    __tablename__ = "automation_runs"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    automation_id = Column(String(36), ForeignKey("automations.id"), nullable=False, index=True)
    status = Column(String(50), default="SUCCESS") # SUCCESS, FAILED, SKIPPED
    trigger_event = Column(JSON, default=dict)
    logs = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), default=utc_now)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    actor_type = Column(String(50), nullable=False) # USER, AI_AGENT, AUTOMATION
    actor_id = Column(String(255), nullable=True)
    action = Column(String(255), nullable=False)
    target_entity = Column(String(100), nullable=False)
    target_id = Column(String(36), nullable=True)
    payload = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=utc_now)

