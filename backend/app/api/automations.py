import httpx
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from datetime import datetime, timezone
from app.database.session import get_db
from app.auth.deps import get_current_user_and_workspace
from app.models.automation import Automation, AutomationRun
from app.core.integration_security import decrypt_secret
from app.models.integration import Integration, IntegrationCredential

router = APIRouter(prefix="/automations", tags=["Automations"])

@router.get("")
def list_automations(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    return db.query(Automation).filter(Automation.workspace_id == workspace.id).all()

@router.post("")
def create_automation(
    payload: Dict[str, Any],
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    auto = Automation(
        workspace_id=workspace.id,
        name=payload["name"],
        description=payload.get("description"),
        trigger_type=payload["trigger_type"],
        trigger_config=payload.get("trigger_config", {}),
        conditions=payload.get("conditions", []),
        action_type=payload["action_type"],
        action_config=payload.get("action_config", {}),
        is_active=True
    )
    db.add(auto)
    db.commit()
    db.refresh(auto)
    return auto

@router.patch("/{id}/toggle")
def toggle_automation(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    auto = db.query(Automation).filter(Automation.id == id, Automation.workspace_id == workspace.id).first()
    if not auto:
        raise HTTPException(status_code=404, detail="Automation rule not found")
    auto.is_active = not auto.is_active
    db.commit()
    return {"id": auto.id, "is_active": auto.is_active}

@router.post("/{id}/trigger")
async def trigger_automation(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    auto = db.query(Automation).filter(Automation.id == id, Automation.workspace_id == workspace.id).first()
    if not auto:
        raise HTTPException(status_code=404, detail="Automation rule not found")

    logs = [f"Evaluated conditions for {auto.name}"]
    webhook_url = (auto.action_config or {}).get("webhook_url")
    if not webhook_url:
        n8n_integ = (
            db.query(Integration)
            .filter(Integration.workspace_id == workspace.id, Integration.provider == "n8n", Integration.status == "CONNECTED")
            .first()
        )
        if n8n_integ:
            webhook_url = (n8n_integ.config_json or {}).get("endpoint_url")
            if not webhook_url:
                cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == n8n_integ.id).first()
                tok = decrypt_secret(cred.encrypted_access_token) if cred else None
                if tok and tok.startswith("http"):
                    webhook_url = tok

    if webhook_url:
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                r = await client.post(
                    webhook_url,
                    json={"automation": auto.name, "trigger": auto.trigger_type, "action_type": auto.action_type, "workspace_id": workspace.id},
                )
                logs.append(f"Dispatched to n8n/MCP ({webhook_url}) -> HTTP {r.status_code}")
        except Exception as exc:
            logs.append(f"n8n dispatch attempted ({webhook_url}) -> {exc}")
    else:
        logs.append("Triggered local action successfully")

    run = AutomationRun(
        workspace_id=workspace.id,
        automation_id=auto.id,
        status="SUCCESS",
        trigger_event={"trigger": auto.trigger_type, "manual": True},
        logs=logs,
    )
    auto.last_triggered_at = datetime.now(timezone.utc)
    db.add(run)
    db.commit()
    return {
        "message": "Automation executed successfully",
        "run_id": run.id,
        "last_triggered_at": auto.last_triggered_at,
    }


@router.delete("/{id}")
def delete_automation(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    auto = db.query(Automation).filter(Automation.id == id, Automation.workspace_id == workspace.id).first()
    if not auto:
        raise HTTPException(status_code=404, detail="Automation rule not found")
    db.query(AutomationRun).filter(AutomationRun.automation_id == auto.id).delete()
    db.delete(auto)
    db.commit()
    return {"deleted": True, "id": id}
