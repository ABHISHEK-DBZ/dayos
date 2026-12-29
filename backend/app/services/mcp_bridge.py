import asyncio
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.integration_security import (
    decrypt_secret,
    encrypt_secret,
    redact_secrets,
    validate_external_url,
)
from app.models.integration import IntegrationAuditLog, MCPServerRegistration


async def _mcp_rpc(
    endpoint_url: str,
    method: str,
    params: Optional[Dict[str, Any]] = None,
    auth_header: Optional[str] = None,
    rpc_id: int = 1,
) -> Dict[str, Any]:
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
    }
    if auth_header:
        headers["Authorization"] = auth_header

    payload = {
        "jsonrpc": "2.0",
        "id": rpc_id,
        "method": method,
        "params": params or {},
    }

    last_exc: Optional[Exception] = None
    for attempt in range(3):
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(endpoint_url, json=payload, headers=headers)
                if resp.status_code in (401, 403):
                    raise HTTPException(status_code=resp.status_code, detail=f"MCP server rejected auth (HTTP {resp.status_code})")
                if resp.status_code >= 500:
                    raise httpx.HTTPStatusError(f"HTTP {resp.status_code}", request=resp.request, response=resp)
                resp.raise_for_status()

                ctype = resp.headers.get("content-type", "")
                if "text/event-stream" in ctype:
                    # Parse first JSON-RPC data line from SSE Streamable HTTP response
                    for line in resp.text.splitlines():
                        if line.startswith("data:"):
                            import json
                            return json.loads(line[5:].strip())
                    return {}
                return resp.json()
        except HTTPException:
            raise
        except Exception as exc:
            last_exc = exc
            if attempt < 2:
                await asyncio.sleep(0.4 * (2 ** attempt))

    raise HTTPException(status_code=502, detail=f"MCP server unreachable: {redact_secrets(str(last_exc))}")


async def register_and_verify_mcp_server(
    workspace_id: str,
    user_id: str,
    name: str,
    endpoint_url: str,
    auth_header: Optional[str],
    db: Session,
) -> MCPServerRegistration:
    clean_url = validate_external_url(endpoint_url, allow_local_docker=False)

    srv = MCPServerRegistration(
        workspace_id=workspace_id,
        name=name.strip()[:120],
        endpoint_url=clean_url,
        transport="streamable-http",
        status="AUTH_PENDING",
        encrypted_auth_header=encrypt_secret(auth_header) if auth_header else None,
    )
    db.add(srv)
    db.flush()

    await check_mcp_server_health(srv, db, user_id=user_id)
    return srv


async def check_mcp_server_health(
    srv: MCPServerRegistration,
    db: Session,
    user_id: Optional[str] = None,
) -> MCPServerRegistration:
    auth_val = decrypt_secret(srv.encrypted_auth_header) if srv.encrypted_auth_header else None
    now = datetime.now(timezone.utc)
    try:
        init_res = await _mcp_rpc(
            srv.endpoint_url,
            "initialize",
            params={
                "protocolVersion": "2024-11-05",
                "capabilities": {},
                "clientInfo": {"name": "DAYOS-MCP-Bridge", "version": "1.0.0"},
            },
            auth_header=auth_val,
            rpc_id=1,
        )
        if "error" in init_res:
            raise HTTPException(status_code=502, detail=str(init_res["error"]))

        tools_res = await _mcp_rpc(srv.endpoint_url, "tools/list", params={}, auth_header=auth_val, rpc_id=2)
        tools = ((tools_res.get("result") or {}).get("tools") or []) if isinstance(tools_res, dict) else []
        validated_tools: List[Dict[str, Any]] = [
            {
                "name": t.get("name"),
                "description": t.get("description", ""),
                "inputSchema": t.get("inputSchema") or {"type": "object", "properties": {}},
            }
            for t in tools
            if isinstance(t, dict) and t.get("name")
        ]

        srv.tools_json = validated_tools
        if not srv.allowed_tools_json:
            srv.allowed_tools_json = [t["name"] for t in validated_tools]
        srv.status = "CONNECTED"
        srv.last_error = None
        srv.last_health_check_at = now
        db.add(
            IntegrationAuditLog(
                workspace_id=srv.workspace_id,
                user_id=user_id,
                provider=f"mcp:{srv.name}",
                action="MCP_HEALTH_CHECK",
                status="CONNECTED",
                detail=f"Discovered {len(validated_tools)} MCP tools",
            )
        )
        db.commit()
        db.refresh(srv)
        return srv
    except Exception as exc:
        detail = redact_secrets(getattr(exc, "detail", str(exc)))
        srv.status = "ERROR"
        srv.last_error = detail
        srv.last_health_check_at = now
        db.add(
            IntegrationAuditLog(
                workspace_id=srv.workspace_id,
                user_id=user_id,
                provider=f"mcp:{srv.name}",
                action="MCP_HEALTH_CHECK",
                status="ERROR",
                detail=detail,
            )
        )
        db.commit()
        db.refresh(srv)
        return srv


async def execute_mcp_tool(
    srv: MCPServerRegistration,
    tool_name: str,
    arguments: Dict[str, Any],
    db: Session,
    user_id: Optional[str] = None,
) -> Dict[str, Any]:
    allowed = srv.allowed_tools_json or []
    if tool_name not in allowed:
        raise HTTPException(status_code=403, detail=f"Tool '{tool_name}' is not permitted for this workspace.")

    tool_def = next((t for t in (srv.tools_json or []) if t.get("name") == tool_name), None)
    if not tool_def:
        raise HTTPException(status_code=404, detail=f"Tool '{tool_name}' not found on MCP server.")

    required_fields = (tool_def.get("inputSchema") or {}).get("required") or []
    missing = [f for f in required_fields if f not in (arguments or {})]
    if missing:
        raise HTTPException(status_code=400, detail=f"Missing required tool arguments: {', '.join(missing)}")

    auth_val = decrypt_secret(srv.encrypted_auth_header) if srv.encrypted_auth_header else None
    res = await _mcp_rpc(
        srv.endpoint_url,
        "tools/call",
        params={"name": tool_name, "arguments": arguments or {}},
        auth_header=auth_val,
        rpc_id=3,
    )
    db.add(
        IntegrationAuditLog(
            workspace_id=srv.workspace_id,
            user_id=user_id,
            provider=f"mcp:{srv.name}",
            action=f"MCP_TOOL_CALL:{tool_name}",
            status="CONNECTED" if "error" not in res else "ERROR",
            detail=redact_secrets(str(res.get("error") or "Executed")),
        )
    )
    db.commit()
    return res
