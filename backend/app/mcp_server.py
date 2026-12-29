import sys
from typing import Optional
try:
    from mcp.server.mcpserver import MCPServer as FastMCP
except ImportError:
    from mcp.server.fastmcp import FastMCP
from app.database.session import SessionLocal
from app.models.identity import Workspace, User
from app.models.work import Task
from app.models.calendar import CalendarEvent
from app.models.finance import Transaction, FinancialAccount
from app.models.inbox import EmailMessage
from app.models.integration import Integration

# Initialize official FastMCP server
mcp = FastMCP("DAYOS")


@mcp.tool()
def get_user_status(email: str) -> str:
    """Fetch the live status of a DAYOS user and their active workspace."""
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        if not user:
            return f"User {email} not found."
        ws = db.query(Workspace).filter(Workspace.owner_id == user.id).first()
        ws_name = ws.name if ws else "Default Workspace"
        return f"User {user.full_name} ({user.email}) is active in workspace '{ws_name}'."
    finally:
        db.close()


@mcp.tool()
def list_tasks(workspace_id: str) -> list[dict]:
    """List tasks in a DAYOS workspace."""
    db = SessionLocal()
    try:
        rows = db.query(Task).filter(Task.workspace_id == workspace_id).limit(25).all()
        return [
            {
                "id": t.id,
                "title": t.title,
                "status": t.status,
                "priority": t.priority,
                "is_completed": t.is_completed,
            }
            for t in rows
        ]
    finally:
        db.close()


@mcp.tool()
def create_task(workspace_id: str, title: str, priority: str = "MEDIUM") -> dict:
    """Create a new task in a DAYOS workspace."""
    db = SessionLocal()
    try:
        task = Task(workspace_id=workspace_id, title=title, priority=priority.upper(), source="MCP")
        db.add(task)
        db.commit()
        db.refresh(task)
        return {"id": task.id, "title": task.title, "priority": task.priority, "status": task.status}
    finally:
        db.close()


@mcp.tool()
def list_integrations(workspace_id: str) -> list[dict]:
    """List connected MCP integrations for a DAYOS workspace."""
    db = SessionLocal()
    try:
        rows = db.query(Integration).filter(Integration.workspace_id == workspace_id).all()
        return [
            {
                "provider": r.provider,
                "status": r.status,
                "scopes": r.scopes,
                "last_synced_at": r.last_synced_at.isoformat() if r.last_synced_at else None,
            }
            for r in rows
        ]
    finally:
        db.close()


@mcp.tool()
def list_inbox_messages(workspace_id: str, tag: Optional[str] = None) -> list[dict]:
    """List synced Gmail and WhatsApp messages in a DAYOS workspace."""
    db = SessionLocal()
    try:
        q = db.query(EmailMessage).filter(EmailMessage.workspace_id == workspace_id)
        if tag:
            q = q.filter(EmailMessage.tag == tag)
        rows = q.order_by(EmailMessage.received_at.desc()).limit(20).all()
        return [
            {
                "id": m.id,
                "sender": m.sender,
                "subject": m.subject,
                "preview": m.preview,
                "tag": m.tag,
                "is_read": m.is_read,
            }
            for m in rows
        ]
    finally:
        db.close()


@mcp.tool()
def get_finance_balance(workspace_id: str) -> dict:
    """Get total wallet balance and recent transaction count for a DAYOS workspace."""
    db = SessionLocal()
    try:
        accounts = db.query(FinancialAccount).filter(FinancialAccount.workspace_id == workspace_id).all()
        total_minor = sum(a.balance_minor for a in accounts)
        tx_count = db.query(Transaction).filter(Transaction.workspace_id == workspace_id).count()
        return {"balance_inr": round(total_minor / 100, 2), "transactions": tx_count}
    finally:
        db.close()


if __name__ == "__main__":
    transport = "streamable-http" if "--http" in sys.argv else "stdio"
    mcp.run(transport=transport)
