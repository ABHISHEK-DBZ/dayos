from app.database.session import Base
from app.models.identity import User, Workspace, WorkspaceMember
from app.models.work import Project, Task
from app.models.calendar import CalendarEvent, Meeting
from app.models.finance import FinancialAccount, Transaction, KhataLoan, KhataSettlement
from app.models.crm import Contact, ContactInteraction
from app.models.ai import AIConversation, AIMessage, AIAction
from app.models.automation import Automation, AutomationRun, AuditLog
from app.models.integration import (
    Integration,
    IntegrationCredential,
    OAuthState,
    MCPServerRegistration,
    IntegrationAuditLog,
)
from app.models.document import Document
from app.models.inbox import EmailMessage
from app.models.academic import Course
from app.models.music import MusicTrack

__all__ = [
    "Base",
    "User",
    "Workspace",
    "WorkspaceMember",
    "Project",
    "Task",
    "CalendarEvent",
    "Meeting",
    "FinancialAccount",
    "Transaction",
    "KhataLoan",
    "KhataSettlement",
    "Contact",
    "ContactInteraction",
    "AIConversation",
    "AIMessage",
    "AIAction",
    "Automation",
    "AutomationRun",
    "AuditLog",
    "Integration",
    "IntegrationCredential",
    "Document",
    "EmailMessage",
    "Course",
    "MusicTrack",
]
