from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx
from fastapi import APIRouter, Body, Depends, HTTPException, Query, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user_and_workspace
from app.core.config import settings
from app.core.integration_security import (
    check_rate_limit,
    decrypt_secret,
    encrypt_secret,
    redact_secrets,
    validate_external_url,
    verify_webhook_signature,
)
from app.database.session import get_db
from app.models.integration import (
    Integration,
    IntegrationAuditLog,
    IntegrationCredential,
    MCPServerRegistration,
)
from app.services.integrations_service import (
    PROVIDER_CONFIGS,
    complete_oauth_callback,
    get_env_value,
    is_provider_configured,
    record_audit,
    start_oauth_flow,
    sync_provider_data,
    verify_and_update_status,
)
from app.services.mcp_bridge import (
    check_mcp_server_health,
    execute_mcp_tool,
    register_and_verify_mcp_server,
)

router = APIRouter(prefix="/integrations", tags=["Integrations"])


@router.get("")
def list_integrations(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
) -> List[Dict[str, Any]]:
    _, workspace = current
    results: List[Dict[str, Any]] = []

    for pid, cfg in PROVIDER_CONFIGS.items():
        db_integ = (
            db.query(Integration)
            .filter(Integration.workspace_id == workspace.id, Integration.provider == pid)
            .first()
        )
        configured = is_provider_configured(pid)
        oauth_supported = bool(
            cfg.get("auth_url")
            and get_env_value(cfg.get("client_id_env"))
            and get_env_value(cfg.get("client_secret_env"))
        )

        if db_integ:
            status_val = db_integ.status
            if status_val == "DISCONNECTED" and not configured:
                status_val = "NOT_CONFIGURED"
            last_synced = (
                db_integ.last_synced_at.strftime("%b %d, %H:%M")
                if db_integ.last_synced_at
                else "Never"
            )
            granted_scopes = db_integ.scopes if isinstance(db_integ.scopes, list) else []
            connected_account = db_integ.connected_account
            last_error = db_integ.last_error
            health_status = db_integ.health_status or "UNKNOWN"
            expires_at = db_integ.token_expires_at.isoformat() if db_integ.token_expires_at else None
            endpoint_url = (db_integ.config_json or {}).get("endpoint_url")
        else:
            status_val = "DISCONNECTED" if configured else "NOT_CONFIGURED"
            last_synced = "Never"
            granted_scopes = []
            connected_account = None
            last_error = None
            health_status = "UNKNOWN"
            expires_at = None
            endpoint_url = None

        results.append(
            {
                "id": pid,
                "name": cfg["name"],
                "category": cfg["category"],
                "status": status_val,
                "description": cfg["description"],
                "icon": cfg["icon"],
                "color": cfg["color"],
                "auth_type": cfg["auth_type"],
                "is_configured": configured,
                "oauth_supported": oauth_supported,
                "required_scopes": cfg["scopes"],
                "granted_scopes": granted_scopes,
                "connected_account": connected_account,
                "last_synced_at": last_synced,
                "last_error": last_error,
                "health_status": health_status,
                "token_expires_at": expires_at,
                "endpoint_url": endpoint_url,
            }
        )

    return results


@router.get("/{provider}/oauth/start")
def oauth_start(
    provider: str,
    request: Request,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    user, workspace = current
    check_rate_limit(f"oauth:{workspace.id}", max_requests=20, window_seconds=60)
    base_url = settings.BACKEND_PUBLIC_URL.rstrip("/") or str(request.base_url).rstrip("/")
    redirect_uri = f"{base_url}{settings.API_V1_PREFIX}/integrations/oauth/{provider}/callback"
    return start_oauth_flow(provider, workspace.id, user.id, redirect_uri, db)


@router.get("/oauth/{provider}/callback")
async def oauth_callback(
    provider: str,
    code: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    error: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    web_target = f"{settings.WEB_APP_URL.rstrip('/')}/dashboard/integrations"
    if error:
        return RedirectResponse(f"{web_target}?oauth={provider}&status=ERROR&error={error}")
    if not code or not state:
        raise HTTPException(status_code=400, detail="Missing OAuth code or state")

    res = await complete_oauth_callback(provider, code, state, db)
    return RedirectResponse(f"{web_target}?oauth={provider}&status={res['status']}")


@router.post("/{provider}/connect")
async def connect_integration(
    provider: str,
    payload: Optional[Dict[str, Any]] = Body(default={}),
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    """
    Stores encrypted credential / gateway URL and IMMEDIATELY executes an
    authenticated test request. Only marks CONNECTED if verification succeeds.
    """
    if provider not in PROVIDER_CONFIGS:
        raise HTTPException(status_code=404, detail=f"Unknown provider: {provider}")

    user, workspace = current
    check_rate_limit(f"connect:{workspace.id}", max_requests=25, window_seconds=60)
    data = payload or {}

    token = (data.get("access_token") or "").strip()
    endpoint_url = (data.get("endpoint_url") or data.get("gateway_url") or "").strip()

    if endpoint_url:
        allow_local = provider in ("whatsapp_business", "n8n") and settings.ENVIRONMENT != "production_strict"
        endpoint_url = validate_external_url(endpoint_url, allow_local_docker=allow_local)

    if not token and not endpoint_url:
        raise HTTPException(
            status_code=400,
            detail="A valid provider access token or reachable gateway URL is required. Placeholder connections are not allowed.",
        )

    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == provider)
        .first()
    )
    if not integ:
        integ = Integration(
            workspace_id=workspace.id,
            provider=provider,
            status="AUTH_PENDING",
            scopes=PROVIDER_CONFIGS[provider]["scopes"],
            config_json={"endpoint_url": endpoint_url} if endpoint_url else {},
        )
        db.add(integ)
        db.flush()
    else:
        integ.status = "AUTH_PENDING"
        cfg_json = dict(integ.config_json or {})
        if endpoint_url:
            cfg_json["endpoint_url"] = endpoint_url
        integ.config_json = cfg_json

    cred = (
        db.query(IntegrationCredential)
        .filter(IntegrationCredential.integration_id == integ.id)
        .first()
    )
    if not cred:
        cred = IntegrationCredential(integration_id=integ.id)
        db.add(cred)

    if token:
        cred.encrypted_access_token = encrypt_secret(token)
    db.commit()

    result = await verify_and_update_status(integ, cred, db, user_id=user.id)
    if result["status"] != "CONNECTED":
        raise HTTPException(
            status_code=400,
            detail=result.get("last_error") or f"Authentication test failed ({result['status']}).",
        )
    return result


@router.post("/{provider}/test")
async def test_integration(
    provider: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    if provider not in PROVIDER_CONFIGS:
        raise HTTPException(status_code=404, detail="Unknown provider")
    user, workspace = current
    check_rate_limit(f"test:{workspace.id}", max_requests=30, window_seconds=60)

    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == provider)
        .first()
    )
    if not integ:
        return {"provider": provider, "status": "DISCONNECTED", "health_status": "UNHEALTHY", "last_error": "Not connected"}

    cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
    return await verify_and_update_status(integ, cred, db, user_id=user.id)


@router.post("/{provider}/sync")
async def sync_integration(
    provider: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    if provider not in PROVIDER_CONFIGS:
        raise HTTPException(status_code=404, detail="Unknown provider")
    user, workspace = current
    check_rate_limit(f"sync:{workspace.id}", max_requests=20, window_seconds=60)

    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == provider)
        .first()
    )
    if not integ or integ.status not in ("CONNECTED", "SYNCING"):
        raise HTTPException(status_code=400, detail=f"{provider} is not in CONNECTED state.")

    cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
    return await sync_provider_data(integ, cred, db, user_id=user.id)


@router.post("/{provider}/disconnect")
async def disconnect_integration(
    provider: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    user, workspace = current
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == provider)
        .first()
    )
    if integ:
        cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
        cfg = PROVIDER_CONFIGS.get(provider) or {}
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
        record_audit(db, workspace.id, provider, "DISCONNECT", "DISCONNECTED", "Revoked and removed credentials", user.id)

    return {"status": "DISCONNECTED", "provider": provider}


# ---------------- MCP Bridge Routes ----------------

@router.get("/mcp/servers")
def list_mcp_servers(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    rows = (
        db.query(MCPServerRegistration)
        .filter(MCPServerRegistration.workspace_id == workspace.id)
        .order_by(MCPServerRegistration.created_at.desc())
        .all()
    )
    return [
        {
            "id": r.id,
            "name": r.name,
            "endpoint_url": r.endpoint_url,
            "transport": r.transport,
            "status": r.status,
            "tools": r.tools_json or [],
            "allowed_tools": r.allowed_tools_json or [],
            "last_error": r.last_error,
            "last_health_check_at": r.last_health_check_at.isoformat() if r.last_health_check_at else None,
        }
        for r in rows
    ]


@router.post("/mcp/servers")
async def create_mcp_server(
    payload: Dict[str, Any] = Body(...),
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    user, workspace = current
    check_rate_limit(f"mcp:{workspace.id}", max_requests=20, window_seconds=60)
    name = (payload.get("name") or "").strip()
    endpoint_url = (payload.get("endpoint_url") or "").strip()
    auth_header = (payload.get("auth_header") or "").strip() or None
    if not name or not endpoint_url:
        raise HTTPException(status_code=400, detail="name and endpoint_url are required")

    srv = await register_and_verify_mcp_server(workspace.id, user.id, name, endpoint_url, auth_header, db)
    return {
        "id": srv.id,
        "name": srv.name,
        "endpoint_url": srv.endpoint_url,
        "status": srv.status,
        "tools": srv.tools_json or [],
        "allowed_tools": srv.allowed_tools_json or [],
        "last_error": srv.last_error,
    }


@router.post("/mcp/servers/{id}/health")
async def health_check_mcp_server(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    user, workspace = current
    srv = (
        db.query(MCPServerRegistration)
        .filter(MCPServerRegistration.id == id, MCPServerRegistration.workspace_id == workspace.id)
        .first()
    )
    if not srv:
        raise HTTPException(status_code=404, detail="MCP server not found")
    srv = await check_mcp_server_health(srv, db, user_id=user.id)
    return {"id": srv.id, "status": srv.status, "tools": srv.tools_json or [], "last_error": srv.last_error}


@router.patch("/mcp/servers/{id}/permissions")
def update_mcp_permissions(
    id: str,
    payload: Dict[str, Any] = Body(...),
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    user, workspace = current
    srv = (
        db.query(MCPServerRegistration)
        .filter(MCPServerRegistration.id == id, MCPServerRegistration.workspace_id == workspace.id)
        .first()
    )
    if not srv:
        raise HTTPException(status_code=404, detail="MCP server not found")
    allowed = payload.get("allowed_tools")
    if not isinstance(allowed, list):
        raise HTTPException(status_code=400, detail="allowed_tools must be a list of tool names")
    srv.allowed_tools_json = [str(t) for t in allowed]
    db.commit()
    record_audit(db, workspace.id, f"mcp:{srv.name}", "MCP_PERMISSIONS", "UPDATED", f"Allowed tools: {len(allowed)}", user.id)
    return {"id": srv.id, "allowed_tools": srv.allowed_tools_json}


@router.post("/mcp/servers/{id}/execute")
async def execute_mcp_server_tool(
    id: str,
    payload: Dict[str, Any] = Body(...),
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    user, workspace = current
    check_rate_limit(f"mcp_exec:{workspace.id}", max_requests=30, window_seconds=60)
    srv = (
        db.query(MCPServerRegistration)
        .filter(MCPServerRegistration.id == id, MCPServerRegistration.workspace_id == workspace.id)
        .first()
    )
    if not srv:
        raise HTTPException(status_code=404, detail="MCP server not found")
    tool_name = (payload.get("tool_name") or "").strip()
    arguments = payload.get("arguments") or {}
    return await execute_mcp_tool(srv, tool_name, arguments, db, user_id=user.id)


@router.delete("/mcp/servers/{id}")
def delete_mcp_server(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    srv = (
        db.query(MCPServerRegistration)
        .filter(MCPServerRegistration.id == id, MCPServerRegistration.workspace_id == workspace.id)
        .first()
    )
    if not srv:
        raise HTTPException(status_code=404, detail="MCP server not found")
    db.delete(srv)
    db.commit()
    return {"deleted": True, "id": id}


# ---------------- Webhooks & Audit Logs ----------------

@router.post("/webhooks/{provider}")
async def receive_provider_webhook(
    provider: str,
    request: Request,
    db: Session = Depends(get_db),
):
    raw = await request.body()
    secret = get_env_value(f"{provider.upper()}_WEBHOOK_SECRET") or settings.WHATSAPP_WEBHOOK_SECRET or ""
    sig = (
        request.headers.get("x-hub-signature-256")
        or request.headers.get("x-slack-signature")
        or request.headers.get("x-dayos-signature")
    )
    if not secret or not verify_webhook_signature(secret, raw, sig):
        raise HTTPException(status_code=401, detail="Invalid or missing webhook signature")

    return {"accepted": True, "provider": provider, "bytes": len(raw)}


@router.get("/audit-logs")
def list_integration_audit_logs(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    rows = (
        db.query(IntegrationAuditLog)
        .filter(IntegrationAuditLog.workspace_id == workspace.id)
        .order_by(IntegrationAuditLog.created_at.desc())
        .limit(40)
        .all()
    )
    return [
        {
            "id": r.id,
            "provider": r.provider,
            "action": r.action,
            "status": r.status,
            "detail": r.detail,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in rows
    ]
