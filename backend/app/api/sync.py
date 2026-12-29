from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Dict, Any
from app.database.session import get_db
from app.auth.deps import get_current_user_and_workspace
from app.models.work import Task
from app.models.finance import Transaction

router = APIRouter(prefix="/sync", tags=["Mobile Synchronization"])

@router.post("/push")
def push_sync(
    payload: Dict[str, Any],
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    tasks_created = 0
    txs_created = 0

    for t_data in payload.get("tasks", []):
        t = Task(
            workspace_id=workspace.id,
            title=t_data["title"],
            description=t_data.get("description"),
            status=t_data.get("status", "TODO"),
            priority=t_data.get("priority", "MEDIUM"),
            source="OFFLINE_ANDROID"
        )
        db.add(t)
        tasks_created += 1

    for tx_data in payload.get("transactions", []):
        tx = Transaction(
            workspace_id=workspace.id,
            account_id=tx_data.get("account_id", "default"),
            category=tx_data.get("category", "General"),
            amount_minor=tx_data["amount_minor"],
            description=tx_data.get("description", "Mobile Quick Expense"),
            transaction_type="EXPENSE"
        )
        db.add(tx)
        txs_created += 1

    db.commit()
    return {
        "status": "SUCCESS",
        "synced": {
            "tasks_applied": tasks_created,
            "transactions_applied": txs_created
        }
    }

@router.get("/pull")
def pull_sync(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    return {"status": "SUCCESS", "delta": "All items up to date"}
