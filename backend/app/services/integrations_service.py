import base64
import hashlib
import os
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import urlencode

import httpx
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.integration_security import (
    decrypt_secret,
    encrypt_secret,
    redact_secrets,
    validate_external_url,
)
from app.models.calendar import CalendarEvent, Meeting
from app.models.document import Document
from app.models.inbox import EmailMessage
from app.models.integration import (
    Integration,
    IntegrationAuditLog,
    IntegrationCredential,
    OAuthState,
)
from app.models.work import Project, Task

PROVIDER_CONFIGS: Dict[str, Dict[str, Any]] = {
    "gmail": {
        "name": "Gmail",
        "category": "Communication",
        "description": "Read Gmail threads, messages, and create draft replies via Google OAuth 2.0",
        "icon": "mail",
        "color": "#EA4335",
        "auth_type": "oauth2",
        "oauth_callback_key": "google",
        "pkce": True,
        "client_id_env": "GOOGLE_CLIENT_ID",
        "client_secret_env": "GOOGLE_CLIENT_SECRET",
        "auth_url": "https://accounts.google.com/o/oauth2/v2/auth",
        "token_url": "https://oauth2.googleapis.com/token",
        "revoke_url": "https://oauth2.googleapis.com/revoke",
        "scopes": [
            "https://www.googleapis.com/auth/gmail.readonly",
            "https://www.googleapis.com/auth/gmail.compose",
        ],
        "extra_auth_params": {"access_type": "offline", "prompt": "consent"},
    },
    "google_calendar": {
        "name": "Google Calendar",
        "category": "Schedule",
        "description": "Sync calendar events, availability, and updates via Google Calendar API",
        "icon": "calendar",
        "color": "#4285F4",
        "auth_type": "oauth2",
        "oauth_callback_key": "google",
        "pkce": True,
        "client_id_env": "GOOGLE_CLIENT_ID",
        "client_secret_env": "GOOGLE_CLIENT_SECRET",
        "auth_url": "https://accounts.google.com/o/oauth2/v2/auth",
        "token_url": "https://oauth2.googleapis.com/token",
        "revoke_url": "https://oauth2.googleapis.com/revoke",
        "scopes": ["https://www.googleapis.com/auth/calendar.events"],
        "extra_auth_params": {"access_type": "offline", "prompt": "consent"},
    },
    "google_meet": {
        "name": "Google Meet",
        "category": "Meetings",
        "description": "Detect Google Meet links and conference metadata from authorized Calendar events",
        "icon": "video",
        "color": "#00897B",
        "auth_type": "oauth2",
        "oauth_callback_key": "google",
        "pkce": True,
        "client_id_env": "GOOGLE_CLIENT_ID",
        "client_secret_env": "GOOGLE_CLIENT_SECRET",
        "auth_url": "https://accounts.google.com/o/oauth2/v2/auth",
        "token_url": "https://oauth2.googleapis.com/token",
        "revoke_url": "https://oauth2.googleapis.com/revoke",
        "scopes": [
            "https://www.googleapis.com/auth/userinfo.email",
            "https://www.googleapis.com/auth/calendar.readonly",
        ],
        "extra_auth_params": {"access_type": "offline", "prompt": "consent"},
    },
    "github": {
        "name": "GitHub",
        "category": "Development",
        "description": "Sync repositories, commits, issues, and pull requests via GitHub OAuth or PAT",
        "icon": "github",
        "color": "#24292F",
        "auth_type": "oauth2_or_token",
        "pkce": False,
        "client_id_env": "GITHUB_CLIENT_ID",
        "client_secret_env": "GITHUB_CLIENT_SECRET",
        "auth_url": "https://github.com/login/oauth/authorize",
        "token_url": "https://github.com/login/oauth/access_token",
        "revoke_url": None,
        "scopes": ["read:user", "repo"],
        "extra_auth_params": {},
    },
    "notion": {
        "name": "Notion",
        "category": "Productivity",
        "description": "Sync authorized Notion pages and databases via Notion OAuth or Integration Token",
        "icon": "file-text",
        "color": "#000000",
        "auth_type": "oauth2_or_token",
        "pkce": False,
        "client_id_env": "NOTION_CLIENT_ID",
        "client_secret_env": "NOTION_CLIENT_SECRET",
        "auth_url": "https://api.notion.com/v1/oauth/authorize",
        "token_url": "https://api.notion.com/v1/oauth/token",
        "revoke_url": None,
        "scopes": ["read_content"],
        "extra_auth_params": {"owner": "user"},
    },
    "slack": {
        "name": "Slack",
        "category": "Communication",
        "description": "Sync authorized Slack channels, messages, and bot events",
        "icon": "slack",
        "color": "#4A154B",
        "auth_type": "oauth2_or_token",
        "pkce": False,
        "client_id_env": "SLACK_CLIENT_ID",
        "client_secret_env": "SLACK_CLIENT_SECRET",
        "auth_url": "https://slack.com/oauth/v2/authorize",
        "token_url": "https://slack.com/api/oauth.v2.access",
        "revoke_url": "https://slack.com/api/auth.revoke",
        "scopes": ["channels:read", "channels:history", "users:read"],
        "extra_auth_params": {},
    },
    "whatsapp_business": {
        "name": "WhatsApp / OpenWA",
        "category": "Messaging",
        "description": "Connect to a reachable OpenWA Gateway (Docker/tunnel) or Meta WhatsApp Cloud API",
        "icon": "message-square",
        "color": "#25D366",
        "auth_type": "gateway_or_token",
        "pkce": False,
        "client_id_env": "OPENWA_GATEWAY_URL",
        "client_secret_env": "OPENWA_API_KEY",
        "auth_url": None,
        "token_url": None,
        "revoke_url": None,
        "scopes": ["messages:read", "messages:send"],
        "extra_auth_params": {},
    },
    "n8n": {
        "name": "n8n MCP & Webhooks",
        "category": "Automation",
        "description": "Connect authorized n8n REST API, webhooks, or Streamable HTTP MCP server",
        "icon": "zap",
        "color": "#EA4B71",
        "auth_type": "gateway_or_token",
        "pkce": False,
        "client_id_env": "N8N_BASE_URL",
        "client_secret_env": "N8N_API_KEY",
        "auth_url": None,
        "token_url": None,
        "revoke_url": None,
        "scopes": ["workflows:read", "webhooks:trigger"],
        "extra_auth_params": {},
    },
    "spotify": {
        "name": "Spotify",
        "category": "Focus & Music",
        "description": "Authorized Spotify playback state and focus controls via OAuth 2.0 + PKCE",
        "icon": "music",
        "color": "#1DB954",
        "auth_type": "oauth2",
        "pkce": True,
        "client_id_env": "SPOTIFY_CLIENT_ID",
        "client_secret_env": "SPOTIFY_CLIENT_SECRET",
        "auth_url": "https://accounts.spotify.com/authorize",
        "token_url": "https://accounts.spotify.com/api/token",
        "revoke_url": None,
        "scopes": [
            "user-read-playback-state",
            "user-modify-playback-state",
            "user-read-currently-playing",
            "playlist-read-private",
            "user-library-read",
        ],
        "extra_auth_params": {},
    },
    "linear": {
        "name": "Linear",
        "category": "Project Management",
        "description": "Sync assigned Linear issues and project updates via OAuth 2.0 or API key",
        "icon": "check-square",
        "color": "#5E6AD2",
        "auth_type": "oauth2_or_token",
        "pkce": True,
        "client_id_env": "LINEAR_CLIENT_ID",
        "client_secret_env": "LINEAR_CLIENT_SECRET",
        "auth_url": "https://linear.app/oauth/authorize",
        "token_url": "https://api.linear.app/oauth/token",
        "revoke_url": "https://api.linear.app/oauth/revoke",
        "scopes": ["read"],
        "extra_auth_params": {},
    },
    "zoom": {
        "name": "Zoom",
        "category": "Meetings",
        "description": "Sync scheduled Zoom meetings and authorized recordings/transcripts via OAuth 2.0",
        "icon": "video",
        "color": "#2D8CFF",
        "auth_type": "oauth2",
        "pkce": True,
        "client_id_env": "ZOOM_CLIENT_ID",
        "client_secret_env": "ZOOM_CLIENT_SECRET",
        "auth_url": "https://zoom.us/oauth/authorize",
        "token_url": "https://zoom.us/oauth/token",
        "revoke_url": "https://zoom.us/oauth/revoke",
        "scopes": ["user:read", "meeting:read"],
        "extra_auth_params": {},
    },
    "discord": {
        "name": "Discord",
        "category": "Community",
        "description": "Sync authorized Discord guilds and bot messages via Discord OAuth 2.0 or Bot Token",
        "icon": "message-circle",
        "color": "#5865F2",
        "auth_type": "oauth2_or_token",
        "pkce": False,
        "client_id_env": "DISCORD_CLIENT_ID",
        "client_secret_env": "DISCORD_CLIENT_SECRET",
        "auth_url": "https://discord.com/api/oauth2/authorize",
        "token_url": "https://discord.com/api/oauth2/token",
        "revoke_url": "https://discord.com/api/oauth2/token/revoke",
        "scopes": ["identify", "guilds"],
        "extra_auth_params": {},
    },
}


def get_env_value(name: Optional[str]) -> str:
    if not name:
        return ""
    return (getattr(settings, name, None) or os.getenv(name) or "").strip()


def is_provider_configured(provider: str) -> bool:
    cfg = PROVIDER_CONFIGS.get(provider)
    if not cfg:
        return False
    if cfg["auth_type"] == "gateway_or_token":
        return True
    if cfg["auth_type"] == "oauth2_or_token":
        return True
    return bool(get_env_value(cfg["client_id_env"]) and get_env_value(cfg["client_secret_env"]))


def record_audit(
    db: Session,
    workspace_id: str,
    provider: str,
    action: str,
    status: str,
    detail: str = "",
    user_id: Optional[str] = None,
) -> None:
    log = IntegrationAuditLog(
        workspace_id=workspace_id,
        user_id=user_id,
        provider=provider,
        action=action,
        status=status,
        detail=redact_secrets(detail),
    )
    db.add(log)
    db.commit()


def _pkce_pair() -> Tuple[str, str]:
    verifier = secrets.token_urlsafe(64)[:96]
    digest = hashlib.sha256(verifier.encode("ascii")).digest()
    challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")
    return verifier, challenge


def resolve_openwa_base_url(integ: Optional[Integration]) -> Optional[str]:
    cfg_url = ((integ.config_json or {}).get("endpoint_url") if integ else None) or ""
    env_url = get_env_value("OPENWA_GATEWAY_URL")
    candidate = (cfg_url or env_url).strip().rstrip("/")
    return candidate or None


def start_oauth_flow(
    provider: str,
    workspace_id: str,
    user_id: str,
    redirect_uri: str,
    db: Session,
) -> Dict[str, Any]:
    cfg = PROVIDER_CONFIGS.get(provider)
    if not cfg or not cfg.get("auth_url"):
        raise HTTPException(status_code=400, detail=f"{provider} does not use browser OAuth redirect.")

    client_id = get_env_value(cfg["client_id_env"])
    client_secret = get_env_value(cfg["client_secret_env"])
    if not client_id or not client_secret:
        raise HTTPException(
            status_code=400,
            detail=f"{cfg['name']} OAuth is not configured on the server ({cfg['client_id_env']} / {cfg['client_secret_env']} missing).",
        )

    state = secrets.token_urlsafe(32)
    verifier, challenge = _pkce_pair() if cfg.get("pkce") else (None, None)

    row = OAuthState(
        state=state,
        workspace_id=workspace_id,
        user_id=user_id,
        provider=provider,
        code_verifier=verifier,
        redirect_uri=redirect_uri,
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=10),
    )
    db.add(row)

    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace_id, Integration.provider == provider)
        .first()
    )
    if not integ:
        integ = Integration(workspace_id=workspace_id, provider=provider, status="AUTH_PENDING")
        db.add(integ)
    else:
        integ.status = "AUTH_PENDING"
    db.commit()

    params: Dict[str, Any] = {
        "client_id": client_id,
        "redirect_uri": redirect_uri,
        "response_type": "code",
        "state": state,
        "scope": " ".join(cfg["scopes"]),
        **(cfg.get("extra_auth_params") or {}),
    }
    if challenge:
        params["code_challenge"] = challenge
        params["code_challenge_method"] = "S256"

    record_audit(db, workspace_id, provider, "OAUTH_START", "AUTH_PENDING", "Generated OAuth authorization URL", user_id)
    return {"authorization_url": f"{cfg['auth_url']}?{urlencode(params)}", "state": state}


async def complete_oauth_callback(
    provider: str,
    code: str,
    state: str,
    db: Session,
) -> Dict[str, Any]:
    st_row = db.query(OAuthState).filter(OAuthState.state == state).first()
    if not st_row:
        raise HTTPException(status_code=400, detail="Invalid or expired OAuth state")

    actual_provider = st_row.provider
    cfg = PROVIDER_CONFIGS.get(actual_provider)
    expected_key = (cfg or {}).get("oauth_callback_key", actual_provider)
    if provider not in (actual_provider, expected_key) or not cfg or not cfg.get("token_url"):
        raise HTTPException(status_code=400, detail="OAuth state does not match provider")

    if st_row.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        db.delete(st_row)
        db.commit()
        raise HTTPException(status_code=400, detail="OAuth state expired. Please retry.")

    client_id = get_env_value(cfg["client_id_env"])
    client_secret = get_env_value(cfg["client_secret_env"])

    token_data: Dict[str, Any] = {
        "grant_type": "authorization_code",
        "code": code,
        "redirect_uri": st_row.redirect_uri,
    }
    if st_row.code_verifier:
        token_data["code_verifier"] = st_row.code_verifier

    headers = {"Accept": "application/json"}
    auth: Optional[Tuple[str, str]] = None
    if actual_provider in ("notion", "zoom", "spotify"):
        auth = (client_id, client_secret)
    else:
        token_data["client_id"] = client_id
        token_data["client_secret"] = client_secret

    async with httpx.AsyncClient(timeout=12.0) as client:
        resp = await client.post(cfg["token_url"], data=token_data, headers=headers, auth=auth)
        if resp.status_code >= 400:
            err_detail = redact_secrets(resp.text)
            record_audit(db, st_row.workspace_id, actual_provider, "OAUTH_CALLBACK", "ERROR", err_detail, st_row.user_id)
            raise HTTPException(status_code=502, detail=f"OAuth token exchange failed: {err_detail}")
        payload = resp.json()

    access_token = payload.get("access_token") or (payload.get("authed_user") or {}).get("access_token")
    if not access_token:
        raise HTTPException(status_code=502, detail="Provider did not return an access_token")

    refresh_token = payload.get("refresh_token")
    expires_in = payload.get("expires_in")
    expires_at = datetime.now(timezone.utc) + timedelta(seconds=int(expires_in)) if expires_in else None
    granted_scopes = (
        payload.get("scope", "").replace(",", " ").split()
        if isinstance(payload.get("scope"), str)
        else cfg["scopes"]
    )

    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == st_row.workspace_id, Integration.provider == actual_provider)
        .first()
    )
    if not integ:
        integ = Integration(workspace_id=st_row.workspace_id, provider=actual_provider)
        db.add(integ)
        db.flush()

    cred = (
        db.query(IntegrationCredential)
        .filter(IntegrationCredential.integration_id == integ.id)
        .first()
    )
    if not cred:
        cred = IntegrationCredential(integration_id=integ.id)
        db.add(cred)

    cred.encrypted_access_token = encrypt_secret(access_token)
    if refresh_token:
        cred.encrypted_refresh_token = encrypt_secret(refresh_token)
    cred.token_expires_at = expires_at
    integ.token_expires_at = expires_at
    integ.scopes = granted_scopes

    db.delete(st_row)
    db.commit()

    # Verify the newly issued token with a real authenticated API call
    verified = await verify_and_update_status(integ, cred, db, user_id=st_row.user_id)
    return verified


async def refresh_provider_token(
    integ: Integration,
    cred: Optional[IntegrationCredential],
    db: Session,
    user_id: Optional[str] = None,
) -> bool:
    cfg = PROVIDER_CONFIGS.get(integ.provider)
    if not cfg or not cfg.get("token_url") or not cred or not cred.encrypted_refresh_token:
        return False

    refresh_tok = decrypt_secret(cred.encrypted_refresh_token)
    client_id = get_env_value(cfg["client_id_env"])
    client_secret = get_env_value(cfg["client_secret_env"])
    if not refresh_tok or not client_id or not client_secret:
        return False

    data = {"grant_type": "refresh_token", "refresh_token": refresh_tok}
    auth = (client_id, client_secret) if integ.provider in ("zoom", "spotify") else None
    if not auth:
        data["client_id"] = client_id
        data["client_secret"] = client_secret

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(cfg["token_url"], data=data, headers={"Accept": "application/json"}, auth=auth)
            if resp.status_code >= 400:
                integ.status = "RECONNECT_REQUIRED"
                integ.last_error = redact_secrets(f"Token refresh failed ({resp.status_code}): {resp.text}")
                db.commit()
                record_audit(db, integ.workspace_id, integ.provider, "TOKEN_REFRESH", "RECONNECT_REQUIRED", integ.last_error, user_id)
                return False
            payload = resp.json()
            new_access = payload.get("access_token")
            if not new_access:
                return False
            cred.encrypted_access_token = encrypt_secret(new_access)
            if payload.get("refresh_token"):
                cred.encrypted_refresh_token = encrypt_secret(payload["refresh_token"])
            if payload.get("expires_in"):
                exp = datetime.now(timezone.utc) + timedelta(seconds=int(payload["expires_in"]))
                cred.token_expires_at = exp
                integ.token_expires_at = exp
            db.commit()
            record_audit(db, integ.workspace_id, integ.provider, "TOKEN_REFRESH", "SUCCESS", "Refreshed OAuth access token", user_id)
            return True
    except Exception as exc:
        integ.status = "ERROR"
        integ.last_error = redact_secrets(str(exc))
        db.commit()
        return False


async def test_provider_token(
    provider: str,
    access_token: Optional[str],
    config_json: Optional[Dict[str, Any]] = None,
) -> Tuple[str, Optional[str], Optional[str]]:
    """
    Executes a real authenticated test request against the provider's API.
    Returns (status, connected_account, error_message).
    """
    cfg_data = config_json or {}
    tok = (access_token or "").strip()

    if provider == "whatsapp_business":
        endpoint = (cfg_data.get("endpoint_url") or get_env_value("OPENWA_GATEWAY_URL") or "").strip().rstrip("/")
        if endpoint:
            headers = {"x-api-key": tok} if tok else {}
            try:
                async with httpx.AsyncClient(timeout=6.0) as client:
                    r = await client.get(f"{endpoint}/api/sessions", headers=headers)
                    if r.status_code == 404:
                        r = await client.get(f"{endpoint}/api/version", headers=headers)
                    if r.status_code in (401, 403):
                        return "RECONNECT_REQUIRED", None, f"OpenWA rejected API key (HTTP {r.status_code})"
                    if r.status_code >= 400:
                        return "ERROR", None, f"OpenWA returned HTTP {r.status_code}"
                    return "CONNECTED", f"OpenWA ({endpoint})", None
            except Exception as exc:
                return "ERROR", None, f"OpenWA gateway unreachable at {endpoint}: {redact_secrets(str(exc))}"
        if not tok:
            return "DISCONNECTED", None, "Provide an OpenWA gateway URL or Meta WhatsApp Cloud API token."
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                r = await client.get(
                    "https://graph.facebook.com/v19.0/me",
                    headers={"Authorization": f"Bearer {tok}"},
                )
                if r.status_code == 401:
                    return "TOKEN_EXPIRED", None, "WhatsApp Cloud API token expired or invalid"
                if r.status_code >= 400:
                    return "ERROR", None, redact_secrets(r.text)
                data = r.json()
                return "CONNECTED", data.get("name") or data.get("id") or "WhatsApp Cloud", None
        except Exception as exc:
            return "ERROR", None, redact_secrets(str(exc))

    if provider == "n8n":
        endpoint = (cfg_data.get("endpoint_url") or get_env_value("N8N_BASE_URL") or "").strip().rstrip("/")
        if not endpoint:
            return "NOT_CONFIGURED", None, "n8n Base URL or Webhook URL is required."
        headers = {"X-N8N-API-KEY": tok} if tok else {}
        try:
            async with httpx.AsyncClient(timeout=6.0) as client:
                probe_url = f"{endpoint}/api/v1/workflows?limit=1" if "/webhook" not in endpoint else endpoint
                r = await client.get(probe_url, headers=headers)
                if r.status_code in (401, 403):
                    return "RECONNECT_REQUIRED", None, f"n8n rejected credentials (HTTP {r.status_code})"
                if r.status_code >= 500:
                    return "ERROR", None, f"n8n server error (HTTP {r.status_code})"
                return "CONNECTED", endpoint, None
        except Exception as exc:
            return "ERROR", None, f"n8n unreachable at {endpoint}: {redact_secrets(str(exc))}"

    if not tok:
        return ("NOT_CONFIGURED" if not is_provider_configured(provider) else "DISCONNECTED"), None, "No access token stored."

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            if provider == "gmail":
                r = await client.get("https://gmail.googleapis.com/gmail/v1/users/me/profile", headers={"Authorization": f"Bearer {tok}"})
                if r.status_code == 401:
                    return "TOKEN_EXPIRED", None, "Google OAuth token expired"
                if r.status_code == 403:
                    return "RECONNECT_REQUIRED", None, "Gmail scope not granted"
                r.raise_for_status()
                return "CONNECTED", r.json().get("emailAddress"), None

            if provider == "google_calendar":
                r = await client.get("https://www.googleapis.com/calendar/v3/calendars/primary", headers={"Authorization": f"Bearer {tok}"})
                if r.status_code == 401:
                    return "TOKEN_EXPIRED", None, "Google OAuth token expired"
                if r.status_code == 403:
                    return "RECONNECT_REQUIRED", None, "Google Calendar scope not granted"
                r.raise_for_status()
                return "CONNECTED", r.json().get("id") or r.json().get("summary"), None

            if provider == "google_meet":
                r = await client.get("https://www.googleapis.com/oauth2/v2/userinfo", headers={"Authorization": f"Bearer {tok}"})
                if r.status_code == 401:
                    return "TOKEN_EXPIRED", None, "Google OAuth token expired"
                r.raise_for_status()
                return "CONNECTED", r.json().get("email"), None

            if provider == "github":
                r = await client.get("https://api.github.com/user", headers={"Authorization": f"Bearer {tok}", "Accept": "application/vnd.github+json"})
                if r.status_code == 401:
                    return "TOKEN_EXPIRED", None, "GitHub token invalid or expired"
                if r.status_code == 403:
                    return "RECONNECT_REQUIRED", None, "GitHub permissions insufficient"
                r.raise_for_status()
                return "CONNECTED", r.json().get("login"), None

            if provider == "notion":
                r = await client.get(
                    "https://api.notion.com/v1/users/me",
                    headers={"Authorization": f"Bearer {tok}", "Notion-Version": "2022-06-28"},
                )
                if r.status_code == 401:
                    return "TOKEN_EXPIRED", None, "Notion token invalid or revoked"
                r.raise_for_status()
                data = r.json()
                return "CONNECTED", data.get("name") or data.get("id"), None

            if provider == "slack":
                r = await client.post("https://slack.com/api/auth.test", headers={"Authorization": f"Bearer {tok}"})
                r.raise_for_status()
                data = r.json()
                if not data.get("ok"):
                    err = data.get("error", "invalid_auth")
                    return ("TOKEN_EXPIRED" if err in ("token_expired", "invalid_auth") else "ERROR"), None, f"Slack auth.test failed: {err}"
                return "CONNECTED", f"{data.get('user')} @ {data.get('team')}", None

            if provider == "linear":
                r = await client.post(
                    "https://api.linear.app/graphql",
                    headers={"Authorization": tok if tok.startswith("lin_api_") else f"Bearer {tok}", "Content-Type": "application/json"},
                    json={"query": "{ viewer { id name email } }"},
                )
                if r.status_code == 401:
                    return "TOKEN_EXPIRED", None, "Linear token expired or invalid"
                r.raise_for_status()
                data = r.json()
                if data.get("errors"):
                    return "ERROR", None, redact_secrets(str(data["errors"][0].get("message")))
                viewer = (data.get("data") or {}).get("viewer") or {}
                return "CONNECTED", viewer.get("email") or viewer.get("name"), None

            if provider == "spotify":
                r = await client.get("https://api.spotify.com/v1/me", headers={"Authorization": f"Bearer {tok}"})
                if r.status_code == 401:
                    return "TOKEN_EXPIRED", None, "Spotify token expired"
                r.raise_for_status()
                data = r.json()
                return "CONNECTED", data.get("email") or data.get("display_name"), None

            if provider == "zoom":
                r = await client.get("https://api.zoom.us/v2/users/me", headers={"Authorization": f"Bearer {tok}"})
                if r.status_code == 401:
                    return "TOKEN_EXPIRED", None, "Zoom token expired"
                r.raise_for_status()
                data = r.json()
                return "CONNECTED", data.get("email") or data.get("first_name"), None

            if provider == "discord":
                auth_header = tok if tok.startswith("Bot ") else f"Bearer {tok}"
                r = await client.get("https://discord.com/api/v10/users/@me", headers={"Authorization": auth_header})
                if r.status_code == 401:
                    return "TOKEN_EXPIRED", None, "Discord token invalid or expired"
                r.raise_for_status()
                data = r.json()
                return "CONNECTED", data.get("username"), None
    except httpx.HTTPStatusError as exc:
        return "ERROR", None, redact_secrets(f"HTTP {exc.response.status_code}: {exc.response.text}")
    except Exception as exc:
        return "ERROR", None, redact_secrets(str(exc))

    return "ERROR", None, "Unsupported provider"


async def verify_and_update_status(
    integ: Integration,
    cred: Optional[IntegrationCredential],
    db: Session,
    user_id: Optional[str] = None,
) -> Dict[str, Any]:
    tok = decrypt_secret(cred.encrypted_access_token) if cred else None
    status_val, account, err = await test_provider_token(integ.provider, tok, integ.config_json)

    # Attempt automatic refresh if expired and refresh token exists
    if status_val == "TOKEN_EXPIRED" and cred and cred.encrypted_refresh_token:
        refreshed = await refresh_provider_token(integ, cred, db, user_id=user_id)
        if refreshed:
            tok = decrypt_secret(cred.encrypted_access_token)
            status_val, account, err = await test_provider_token(integ.provider, tok, integ.config_json)

    now = datetime.now(timezone.utc)
    integ.status = status_val
    integ.last_health_check_at = now
    integ.health_status = "HEALTHY" if status_val == "CONNECTED" else "UNHEALTHY"
    integ.last_error = redact_secrets(err) if err else None
    if account:
        integ.connected_account = account
    db.commit()

    record_audit(
        db,
        integ.workspace_id,
        integ.provider,
        "HEALTH_CHECK",
        status_val,
        err or f"Verified {integ.provider} ({account or 'ok'})",
        user_id,
    )
    return {
        "provider": integ.provider,
        "status": integ.status,
        "health_status": integ.health_status,
        "connected_account": integ.connected_account,
        "last_error": integ.last_error,
    }


async def sync_provider_data(
    integ: Integration,
    cred: Optional[IntegrationCredential],
    db: Session,
    user_id: Optional[str] = None,
) -> Dict[str, Any]:
    tok = decrypt_secret(cred.encrypted_access_token) if cred else None
    if integ.token_expires_at and integ.token_expires_at.replace(tzinfo=timezone.utc) <= datetime.now(timezone.utc):
        await refresh_provider_token(integ, cred, db, user_id=user_id)
        tok = decrypt_secret(cred.encrypted_access_token) if cred else None

    integ.status = "SYNCING"
    db.commit()

    imported = 0
    detail = ""
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            if integ.provider == "gmail":
                if not tok:
                    raise HTTPException(status_code=400, detail="Gmail token missing")
                r = await client.get(
                    "https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10",
                    headers={"Authorization": f"Bearer {tok}"},
                )
                r.raise_for_status()
                for m in r.json().get("messages", []):
                    mr = await client.get(
                        f"https://gmail.googleapis.com/gmail/v1/users/me/messages/{m['id']}?format=metadata&metadataHeaders=From&metadataHeaders=Subject",
                        headers={"Authorization": f"Bearer {tok}"},
                    )
                    if mr.status_code != 200:
                        continue
                    md = mr.json()
                    hdrs = {h["name"].lower(): h["value"] for h in md.get("payload", {}).get("headers", [])}
                    subj = hdrs.get("subject", "(No Subject)")[:180]
                    snip = md.get("snippet", "")[:180]
                    sender_raw = hdrs.get("from", "Gmail")
                    if not db.query(EmailMessage).filter(EmailMessage.workspace_id == integ.workspace_id, EmailMessage.subject == subj, EmailMessage.preview == snip).first():
                        db.add(EmailMessage(workspace_id=integ.workspace_id, sender=sender_raw.split("<")[0].strip()[:80] or "Gmail", sender_email=sender_raw[:120], subject=subj, preview=snip, body=snip, tag="Gmail", is_read=False))
                        imported += 1

            elif integ.provider == "google_calendar":
                if not tok:
                    raise HTTPException(status_code=400, detail="Google Calendar token missing")
                r = await client.get(
                    "https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=15&singleEvents=true",
                    headers={"Authorization": f"Bearer {tok}"},
                )
                r.raise_for_status()
                for item in r.json().get("items", []):
                    title = (item.get("summary") or "Calendar Event")[:120]
                    sr = (item.get("start") or {}).get("dateTime") or (item.get("start") or {}).get("date")
                    er = (item.get("end") or {}).get("dateTime") or (item.get("end") or {}).get("date")
                    if not sr:
                        continue
                    sdt = datetime.fromisoformat(sr.replace("Z", "+00:00"))
                    edt = datetime.fromisoformat(er.replace("Z", "+00:00")) if er else sdt
                    if not db.query(CalendarEvent).filter(CalendarEvent.workspace_id == integ.workspace_id, CalendarEvent.title == title, CalendarEvent.start_time == sdt).first():
                        db.add(CalendarEvent(workspace_id=integ.workspace_id, title=title, description=item.get("description") or "Synced from Google Calendar", event_type="MEETING", start_time=sdt, end_time=edt, location=item.get("location"), meet_url=item.get("hangoutLink")))
                        imported += 1

            elif integ.provider == "notion":
                if not tok:
                    raise HTTPException(status_code=400, detail="Notion token missing")
                r = await client.post(
                    "https://api.notion.com/v1/search",
                    headers={"Authorization": f"Bearer {tok}", "Notion-Version": "2022-06-28", "Content-Type": "application/json"},
                    json={"page_size": 10},
                )
                r.raise_for_status()
                for item in r.json().get("results", []):
                    title = "Notion Page"
                    for pv in (item.get("properties") or {}).values():
                        if isinstance(pv, dict) and pv.get("type") == "title":
                            title = "".join(t.get("plain_text", "") for t in (pv.get("title") or [])) or title
                            break
                    page_id = item.get("id")
                    summary_text = None
                    if page_id:
                        try:
                            br = await client.get(
                                f"https://api.notion.com/v1/blocks/{page_id}/children?page_size=30",
                                headers={"Authorization": f"Bearer {tok}", "Notion-Version": "2022-06-28"},
                            )
                            if br.status_code == 200:
                                lines = []
                                for b in br.json().get("results", []):
                                    bt = b.get("type", "paragraph")
                                    rt = (b.get(bt) or {}).get("rich_text") or []
                                    txt = "".join(x.get("plain_text", "") for x in rt).strip()
                                    if txt:
                                        lines.append(txt)
                                if lines:
                                    summary_text = "\n\n".join(lines)[:4000]
                        except Exception:
                            pass
                    existing_doc = db.query(Document).filter(Document.workspace_id == integ.workspace_id, Document.title == title[:150]).first()
                    if not existing_doc:
                        db.add(Document(workspace_id=integ.workspace_id, title=title[:150], category="COLLEGE", doc_type="Notion Page", url=item.get("url"), summary=summary_text))
                        imported += 1
                    elif summary_text and not existing_doc.summary:
                        existing_doc.summary = summary_text

            elif integ.provider == "github":
                if not tok:
                    raise HTTPException(status_code=400, detail="GitHub token missing")
                r = await client.get(
                    "https://api.github.com/user/repos?sort=updated&per_page=8",
                    headers={"Authorization": f"Bearer {tok}", "Accept": "application/vnd.github+json"},
                )
                r.raise_for_status()
                for repo in r.json():
                    rname = repo.get("full_name") or repo.get("name")
                    if rname and not db.query(Project).filter(Project.workspace_id == integ.workspace_id, Project.title == rname).first():
                        db.add(Project(workspace_id=integ.workspace_id, title=rname[:120], description=(repo.get("description") or "GitHub Repository")[:400], category="STARTUP", status="ACTIVE"))
                        imported += 1

            elif integ.provider == "linear":
                if not tok:
                    raise HTTPException(status_code=400, detail="Linear token missing")
                r = await client.post(
                    "https://api.linear.app/graphql",
                    headers={"Authorization": tok if tok.startswith("lin_api_") else f"Bearer {tok}", "Content-Type": "application/json"},
                    json={"query": "{ viewer { assignedIssues(first: 10) { nodes { id title state { name } } } } }"},
                )
                r.raise_for_status()
                nodes = ((r.json().get("data") or {}).get("viewer") or {}).get("assignedIssues", {}).get("nodes", [])
                for issue in nodes:
                    t_title = issue.get("title", "")[:150]
                    if t_title and not db.query(Task).filter(Task.workspace_id == integ.workspace_id, Task.title == t_title).first():
                        db.add(Task(workspace_id=integ.workspace_id, title=t_title, status="TODO", priority="MEDIUM", source="LINEAR"))
                        imported += 1

            elif integ.provider == "slack":
                if not tok:
                    raise HTTPException(status_code=400, detail="Slack token missing")
                r = await client.get("https://slack.com/api/conversations.list?limit=10", headers={"Authorization": f"Bearer {tok}"})
                r.raise_for_status()
                sdata = r.json()
                if not sdata.get("ok"):
                    raise HTTPException(status_code=400, detail=f"Slack error: {sdata.get('error')}")
                detail = f"Verified {len(sdata.get('channels', []))} Slack channels"

            elif integ.provider == "zoom":
                if not tok:
                    raise HTTPException(status_code=400, detail="Zoom token missing")
                r = await client.get("https://api.zoom.us/v2/users/me/meetings?page_size=10", headers={"Authorization": f"Bearer {tok}"})
                r.raise_for_status()
                for m in r.json().get("meetings", []):
                    topic = (m.get("topic") or "Zoom Meeting")[:150]
                    if not db.query(Meeting).filter(Meeting.workspace_id == integ.workspace_id, Meeting.title == topic).first():
                        db.add(Meeting(workspace_id=integ.workspace_id, title=topic, platform="ZOOM", summary=m.get("join_url") or "Zoom Meeting"))
                        imported += 1

            elif integ.provider == "whatsapp_business":
                endpoint = resolve_openwa_base_url(integ)
                if not endpoint:
                    raise HTTPException(status_code=400, detail="OpenWA gateway URL not configured")
                headers = {"x-api-key": tok} if tok else {}
                r = await client.get(f"{endpoint}/api/chats", headers=headers)
                r.raise_for_status()
                raw = r.json()
                items = raw if isinstance(raw, list) else raw.get("data", raw.get("chats", []))
                for item in items[:20]:
                    sender = str(item.get("name") or item.get("from") or "WhatsApp")[:80]
                    sid = str(item.get("id") or "wa@openwa.local")[:120]
                    body = str((item.get("lastMessage") or {}).get("body") if isinstance(item.get("lastMessage"), dict) else item.get("body") or "WhatsApp message")[:180]
                    if not db.query(EmailMessage).filter(EmailMessage.workspace_id == integ.workspace_id, EmailMessage.sender_email == sid, EmailMessage.preview == body).first():
                        db.add(EmailMessage(workspace_id=integ.workspace_id, sender=sender, sender_email=sid, subject=f"WhatsApp • {sender}", preview=body, body=body, tag="WhatsApp", is_read=False))
                        imported += 1

            elif integ.provider in ("google_meet", "spotify", "discord", "n8n"):
                status_val, account, err = await test_provider_token(integ.provider, tok, integ.config_json)
                if status_val != "CONNECTED":
                    raise HTTPException(status_code=400, detail=err or "Provider check failed")
                detail = f"Verified live state for {account or integ.provider}"

        now = datetime.now(timezone.utc)
        integ.status = "CONNECTED"
        integ.health_status = "HEALTHY"
        integ.last_error = None
        integ.last_synced_at = now
        db.commit()
        record_audit(db, integ.workspace_id, integ.provider, "SYNC", "CONNECTED", detail or f"Synced {imported} items", user_id)
        return {"status": "CONNECTED", "synced": imported, "detail": detail, "last_synced_at": now.strftime("%b %d, %H:%M")}

    except httpx.HTTPStatusError as exc:
        code = exc.response.status_code
        integ.status = "TOKEN_EXPIRED" if code == 401 else "RECONNECT_REQUIRED" if code == 403 else "ERROR"
        integ.health_status = "UNHEALTHY"
        integ.last_error = redact_secrets(f"HTTP {code}: {exc.response.text}")
        db.commit()
        record_audit(db, integ.workspace_id, integ.provider, "SYNC", integ.status, integ.last_error, user_id)
        raise HTTPException(status_code=502, detail=integ.last_error)
    except HTTPException as exc:
        integ.status = "ERROR"
        integ.health_status = "UNHEALTHY"
        integ.last_error = redact_secrets(str(exc.detail))
        db.commit()
        record_audit(db, integ.workspace_id, integ.provider, "SYNC", "ERROR", integ.last_error, user_id)
        raise
    except Exception as exc:
        integ.status = "ERROR"
        integ.health_status = "UNHEALTHY"
        integ.last_error = redact_secrets(str(exc))
        db.commit()
        record_audit(db, integ.workspace_id, integ.provider, "SYNC", "ERROR", integ.last_error, user_id)
        raise HTTPException(status_code=502, detail=integ.last_error)
