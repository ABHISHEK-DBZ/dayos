from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta, timezone
from app.database.session import get_db
from app.auth.deps import get_current_user_and_workspace
from app.models.ai import AIConversation, AIMessage, AIAction
from app.models.work import Task, Project
from app.models.calendar import CalendarEvent
from app.models.finance import Transaction, FinancialAccount, KhataLoan
from app.models.academic import Course
from app.models.crm import Contact
from app.schemas.ai import AIChatRequest, AIChatResponse, AIProposedActionResponse
from app.agents.orchestrator import orchestrator

router = APIRouter(prefix="/ai", tags=["AI Executive"])

@router.post("/chat", response_model=AIChatResponse)
async def chat_with_orchestrator(
    req: AIChatRequest,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current

    conv_id = req.conversation_id
    if not conv_id:
        conv = AIConversation(
            workspace_id=workspace.id,
            title=f"Chat {datetime.now(timezone.utc).strftime('%b %d, %H:%M')}"
        )
        db.add(conv)
        db.flush()
        conv_id = conv.id

    user_msg = AIMessage(
        conversation_id=conv_id,
        role="USER",
        content=req.message,
        metadata_json={"voice_input": req.voice_input}
    )
    db.add(user_msg)
    db.flush()

    orchestrator_output = await orchestrator.run(
        prompt=req.message,
        context={"workspace_id": workspace.id}
    )

    saved_actions = []
    for pa in orchestrator_output.get("proposed_actions", []):
        action = AIAction(
            workspace_id=workspace.id,
            agent_name=pa["agent_name"],
            action_type=pa["action_type"],
            title=pa["title"],
            parameters=pa["parameters"],
            risk_level=pa.get("risk_level", "MEDIUM"),
            status="PENDING",
            requires_approval=pa.get("requires_approval", True)
        )
        db.add(action)
        db.flush()
        saved_actions.append(action)

    assistant_msg = AIMessage(
        conversation_id=conv_id,
        role="ASSISTANT",
        content=orchestrator_output["reply"],
        metadata_json={"actions_count": len(saved_actions)}
    )
    db.add(assistant_msg)
    db.commit()

    return {
        "reply": orchestrator_output["reply"],
        "conversation_id": conv_id,
        "proposed_actions": [AIProposedActionResponse.model_validate(a) for a in saved_actions]
    }

@router.get("/actions/pending", response_model=List[AIProposedActionResponse])
def list_pending_actions(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    actions = (
        db.query(AIAction)
        .filter(AIAction.workspace_id == workspace.id, AIAction.status == "PENDING")
        .order_by(AIAction.created_at.desc())
        .all()
    )
    return [AIProposedActionResponse.model_validate(a) for a in actions]

@router.post("/actions/{id}/approve")
def approve_action(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    action = (
        db.query(AIAction)
        .filter(AIAction.id == id, AIAction.workspace_id == workspace.id)
        .first()
    )
    if not action:
        raise HTTPException(status_code=404, detail="Action not found")

    action.status = "EXECUTED"
    action.executed_at = datetime.now(timezone.utc)

    # Real tool execution and persistence
    if action.action_type == "CREATE_TASK":
        params = action.parameters or {}
        due = None
        if params.get("due_date"):
            try:
                due = datetime.fromisoformat(params["due_date"].replace("Z", "+00:00"))
            except Exception:
                pass
        real_task = Task(
            workspace_id=workspace.id,
            title=params.get("title", action.title),
            priority=params.get("priority", "MEDIUM"),
            due_date=due,
            source="AI"
        )
        db.add(real_task)
        db.flush()
        action.execution_result = {"status": "SUCCESS", "entity_type": "TASK", "entity_id": real_task.id}
    elif action.action_type in ("PROPOSE_CALENDAR_BLOCK", "CREATE_EVENT"):
        params = action.parameters or {}
        start = datetime.now(timezone.utc)
        end = start
        if params.get("start_time"):
            try:
                start = datetime.fromisoformat(params["start_time"].replace("Z", "+00:00"))
            except Exception:
                pass
        if params.get("end_time"):
            try:
                end = datetime.fromisoformat(params["end_time"].replace("Z", "+00:00"))
            except Exception:
                pass
        real_event = CalendarEvent(
            workspace_id=workspace.id,
            title=params.get("title", action.title),
            event_type=params.get("event_type", "FOCUS"),
            start_time=start,
            end_time=end
        )
        db.add(real_event)
        db.flush()
        action.execution_result = {"status": "SUCCESS", "entity_type": "CALENDAR_EVENT", "entity_id": real_event.id}
    elif action.action_type in ("LOG_EXPENSE", "LOG_INCOME"):
        params = action.parameters or {}
        acc = db.query(FinancialAccount).filter(FinancialAccount.workspace_id == workspace.id).first()
        if not acc:
            acc = FinancialAccount(
                workspace_id=workspace.id,
                name="Primary Wallet",
                account_type="WALLET",
                balance_minor=0,
                currency="INR",
            )
            db.add(acc)
            db.flush()
        amt = int(params.get("amount_minor", 0))
        tx_type = "INCOME" if action.action_type == "LOG_INCOME" else "EXPENSE"
        tx = Transaction(
            workspace_id=workspace.id,
            account_id=acc.id,
            transaction_type=tx_type,
            category=params.get("category", "General"),
            amount_minor=amt,
            description=params.get("description", action.title),
        )
        if tx_type == "INCOME":
            acc.balance_minor += amt
        else:
            acc.balance_minor -= amt
        db.add(tx)
        db.flush()
        action.execution_result = {"status": "SUCCESS", "entity_type": "TRANSACTION", "entity_id": tx.id}
    elif action.action_type == "CREATE_KHATA":
        params = action.parameters or {}
        loan = KhataLoan(
            workspace_id=workspace.id,
            contact_name=params.get("contact_name", "Peer Contact"),
            direction=params.get("direction", "LENT"),
            amount_minor=int(params.get("amount_minor", 0)),
            notes=params.get("notes", action.title),
        )
        db.add(loan)
        db.flush()
        action.execution_result = {"status": "SUCCESS", "entity_type": "KHATA", "entity_id": loan.id}
    elif action.action_type == "CREATE_HACKATHON":
        params = action.parameters or {}
        days = int(params.get("days", 7))
        hack = Project(
            workspace_id=workspace.id,
            title=params.get("title", action.title),
            category="HACKATHON",
            deadline=datetime.now(timezone.utc) + timedelta(days=days),
            status="ACTIVE",
        )
        db.add(hack)
        db.flush()
        action.execution_result = {"status": "SUCCESS", "entity_type": "HACKATHON", "entity_id": hack.id}
    elif action.action_type == "CREATE_CONTACT":
        params = action.parameters or {}
        contact = Contact(
            workspace_id=workspace.id,
            name=params.get("name", action.title),
        )
        db.add(contact)
        db.flush()
        action.execution_result = {"status": "SUCCESS", "entity_type": "CONTACT", "entity_id": contact.id}
    elif action.action_type == "CREATE_COURSE":
        params = action.parameters or {}
        course = Course(
            workspace_id=workspace.id,
            name=params.get("name", action.title),
            code=params.get("code", "CS101"),
        )
        db.add(course)
        db.flush()
        action.execution_result = {"status": "SUCCESS", "entity_type": "COURSE", "entity_id": course.id}
    else:
        action.execution_result = {"status": "SUCCESS", "message": f"{action.title} executed successfully"}

    db.commit()

    return {"status": "EXECUTED", "action_id": action.id, "title": action.title, "result": action.execution_result}

@router.post("/actions/{id}/reject")
def reject_action(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    action = (
        db.query(AIAction)
        .filter(AIAction.id == id, AIAction.workspace_id == workspace.id)
        .first()
    )
    if not action:
        raise HTTPException(status_code=404, detail="Action not found")

    action.status = "REJECTED"
    db.commit()

    return {"status": "REJECTED", "action_id": action.id}
