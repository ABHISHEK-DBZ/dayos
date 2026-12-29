from typing import Optional
import httpx
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user_and_workspace
from app.core.config import settings
from app.core.integration_security import check_rate_limit, decrypt_secret
from app.database.session import get_db
from app.models.integration import Integration, IntegrationCredential
from app.services.integrations_service import (
    PROVIDER_CONFIGS,
    complete_oauth_callback,
    is_provider_configured,
    record_audit,
    refresh_provider_token,
    start_oauth_flow,
    sync_provider_data,
    verify_and_update_status,
)

router = APIRouter(prefix="/api/integrations", tags=["OAuth Integrations"])


def _resolve_provider_alias(provider: str) -> str:
    if provider == "google":
        return "gmail"
    return provider


@router.get("/{provider}/connect")
def oauth_connect(
    provider: str,
    request: Request,
    redirect: bool = Query(False),
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    actual = _resolve_provider_alias(provider)
    cfg = PROVIDER_CONFIGS.get(actual)
    if not cfg:
        raise HTTPException(status_code=404, detail=f"Unknown provider: {provider}")

    user, workspace = current
    check_rate_limit(f"oauth:{workspace.id}", max_requests=25, window_seconds=60)

    cb_key = cfg.get("oauth_callback_key", actual)
    base_url = settings.BACKEND_PUBLIC_URL.rstrip("/") or str(request.base_url).rstrip("/")
    redirect_uri = f"{base_url}/api/integrations/{cb_key}/callback"
    res = start_oauth_flow(actual, workspace.id, user.id, redirect_uri, db)
    res["redirect_uri"] = redirect_uri
    if redirect:
        return RedirectResponse(res["authorization_url"])
    return res


@router.get("/{provider}/callback")
async def oauth_callback(
    provider: str,
    code: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    error: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    web_target = f"{settings.WEB_APP_URL.rstrip('/')}/dashboard/integrations/"
    if error:
        return RedirectResponse(f"{web_target}?oauth={provider}&status=ERROR&error={error}")
    if not code or not state:
        raise HTTPException(status_code=400, detail="Missing OAuth code or state")

    res = await complete_oauth_callback(provider, code, state, db)
    return RedirectResponse(f"{web_target}?oauth={res['provider']}&status={res['status']}")


@router.get("/{provider}/status")
async def integration_status(
    provider: str,
    verify: bool = Query(False),
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    actual = _resolve_provider_alias(provider)
    if actual not in PROVIDER_CONFIGS:
        raise HTTPException(status_code=404, detail="Unknown provider")

    user, workspace = current
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == actual)
        .first()
    )
    if not integ:
        return {
            "provider": actual,
            "status": "DISCONNECTED" if is_provider_configured(actual) else "NOT_CONFIGURED",
            "health_status": "UNKNOWN",
            "connected_account": None,
            "granted_scopes": [],
        }

    if verify:
        cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
        return await verify_and_update_status(integ, cred, db, user_id=user.id)

    return {
        "provider": actual,
        "status": integ.status,
        "health_status": integ.health_status or "UNKNOWN",
        "connected_account": integ.connected_account,
        "granted_scopes": integ.scopes or [],
        "last_synced_at": integ.last_synced_at.isoformat() if integ.last_synced_at else None,
        "token_expires_at": integ.token_expires_at.isoformat() if integ.token_expires_at else None,
        "last_error": integ.last_error,
    }


@router.post("/{provider}/refresh")
async def integration_refresh(
    provider: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    actual = _resolve_provider_alias(provider)
    user, workspace = current
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == actual)
        .first()
    )
    if not integ:
        raise HTTPException(status_code=404, detail="Integration not found")
    cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
    ok = await refresh_provider_token(integ, cred, db, user_id=user.id)
    if not ok:
        raise HTTPException(status_code=400, detail="Token refresh unavailable or failed; reconnect required.")
    return await verify_and_update_status(integ, cred, db, user_id=user.id)


@router.post("/{provider}/disconnect")
async def integration_disconnect(
    provider: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    actual = _resolve_provider_alias(provider)
    user, workspace = current
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == actual)
        .first()
    )
    if integ:
        cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
        cfg = PROVIDER_CONFIGS.get(actual) or {}
        if cred and cred.encrypted_access_token and cfg.get("revoke_url"):
            tok = decrypt_secret(cred.encrypted_access_token)
            if tok:
                try:
                    async with httpx.AsyncClient(timeout=5.0) as client:
                        await client.post(cfg["revoke_url"], data={"token": tok})
                except Exception:
                    pass
        db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).delete()
        integ.status = "DISCONNECTED"
        integ.health_status = "UNKNOWN"
        integ.connected_account = None
        integ.last_error = None
        integ.token_expires_at = None
        db.commit()
        record_audit(db, workspace.id, actual, "DISCONNECT", "DISCONNECTED", "Revoked and removed credentials", user.id)
    return {"status": "DISCONNECTED", "provider": actual}


@router.post("/{provider}/sync")
async def integration_sync(
    provider: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    actual = _resolve_provider_alias(provider)
    user, workspace = current
    check_rate_limit(f"sync:{workspace.id}", max_requests=20, window_seconds=60)
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == actual)
        .first()
    )
    if not integ or integ.status not in ("CONNECTED", "SYNCING"):
        raise HTTPException(status_code=400, detail=f"{actual} is not in CONNECTED state.")
    cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
    return await sync_provider_data(integ, cred, db, user_id=user.id)
