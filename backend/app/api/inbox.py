import os
import httpx
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List
from datetime import datetime, timezone

from app.database.session import get_db
from app.auth.deps import get_current_user_and_workspace
from app.models.inbox import EmailMessage
from app.models.integration import Integration, IntegrationCredential
from app.core.integration_security import decrypt_secret
from app.services.integrations_service import resolve_openwa_base_url, sync_provider_data
from app.schemas.base import BaseModel

router = APIRouter(prefix="/inbox", tags=["Inbox"])


class EmailResponse(BaseModel):
    id: str
    workspace_id: str
    sender: str
    sender_email: str
    subject: str
    preview: str
    body: Optional[str] = None
    tag: str
    is_read: bool
    reply_body: Optional[str] = None
    replied_at: Optional[datetime] = None
    received_at: datetime


class ReplyRequest(BaseModel):
    body: str


@router.get("", response_model=List[EmailResponse])
def list_emails(
    tag: Optional[str] = None,
    unread_only: bool = False,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    query = db.query(EmailMessage).filter(EmailMessage.workspace_id == workspace.id)
    if tag:
        query = query.filter(EmailMessage.tag == tag)
    if unread_only:
        query = query.filter(EmailMessage.is_read == False)
    return query.order_by(EmailMessage.received_at.desc()).all()


@router.patch("/{id}/read", response_model=EmailResponse)
def mark_read(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    email = (
        db.query(EmailMessage)
        .filter(EmailMessage.id == id, EmailMessage.workspace_id == workspace.id)
        .first()
    )
    if not email:
        raise HTTPException(status_code=404, detail="Email not found")
    email.is_read = True
    db.commit()
    db.refresh(email)
    return email


@router.post("/{id}/reply", response_model=EmailResponse)
def send_reply(
    id: str,
    req: ReplyRequest,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    email = (
        db.query(EmailMessage)
        .filter(EmailMessage.id == id, EmailMessage.workspace_id == workspace.id)
        .first()
    )
    if not email:
        raise HTTPException(status_code=404, detail="Email not found")
    if not req.body.strip():
        raise HTTPException(status_code=400, detail="Reply body is required")
    # shortcut: replies are stored, not dispatched; wire Gmail/Graph send here when OAuth is enabled.
    email.reply_body = req.body
    email.replied_at = datetime.now(timezone.utc)
    email.is_read = True
    db.commit()
    db.refresh(email)
    return email


def _get_provider_cred(db: Session, workspace_id: str, provider: str):
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace_id, Integration.provider == provider)
        .first()
    )
    if not integ or integ.status != "CONNECTED":
        return None, None
    cred = (
        db.query(IntegrationCredential)
        .filter(IntegrationCredential.integration_id == integ.id)
        .first()
    )
    return integ, cred


class OpenWASendRequest(BaseModel):
    to: str
    message: str


class InboxImportItem(BaseModel):
    sender: str
    sender_email: str
    subject: str
    preview: str
    body: Optional[str] = None
    tag: str = "WhatsApp"


class InboxImportRequest(BaseModel):
    items: List[InboxImportItem]


@router.post("/import")
def import_inbox_messages(
    req: InboxImportRequest,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    imported = 0
    for item in req.items[:50]:
        exists = (
            db.query(EmailMessage)
            .filter(
                EmailMessage.workspace_id == workspace.id,
                EmailMessage.sender_email == item.sender_email[:120],
                EmailMessage.preview == item.preview[:180],
            )
            .first()
        )
        if not exists:
            db.add(
                EmailMessage(
                    workspace_id=workspace.id,
                    sender=item.sender[:80],
                    sender_email=item.sender_email[:120],
                    subject=item.subject[:180],
                    preview=item.preview[:180],
                    body=item.body or item.preview,
                    tag=item.tag[:40],
                    is_read=False,
                )
            )
            imported += 1
    db.commit()
    return {
        "synced": imported,
        "bot_connected": bool(bot_auth),
        "message": (
            f"Synced {imported} Discord channel messages."
            if bot_auth
            else f"Synced {imported} Discord servers. To read live channel chat messages, Discord requires a Bot Token (Bot ...) — add it in Integrations -> Discord -> Connect Token / URL."
        ),
    }


@router.post("/sync-slack")
async def sync_slack_messages(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == "slack")
        .first()
    )
    if not integ or integ.status != "CONNECTED":
        raise HTTPException(
            status_code=400,
            detail="Slack is not connected. Connect Slack via OAuth in Integrations first.",
        )
    cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
    tok = decrypt_secret(cred.encrypted_access_token) if cred else None
    if not tok:
        raise HTTPException(status_code=400, detail="Slack token missing.")

    imported = 0
    hdr = {"Authorization": f"Bearer {tok.strip()}"}
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            ch_resp = await client.get(
                "https://slack.com/api/conversations.list?types=public_channel,private_channel&limit=8",
                headers=hdr,
            )
            ch_resp.raise_for_status()
            ch_data = ch_resp.json()
            if not ch_data.get("ok"):
                raise HTTPException(status_code=400, detail=f"Slack error: {ch_data.get('error')}")

            for ch in (ch_data.get("channels") or [])[:5]:
                cid = ch.get("id")
                cname = ch.get("name") or "general"
                hist = await client.get(
                    f"https://slack.com/api/conversations.history?channel={cid}&limit=8",
                    headers=hdr,
                )
                if hist.status_code == 200 and hist.json().get("ok"):
                    for msg in hist.json().get("messages") or []:
                        text_val = (msg.get("text") or "").strip()[:180]
                        if not text_val:
                            continue
                        sender = str(msg.get("user") or "Slack Member")[:80]
                        subj = f"Slack #{cname}"[:180]
                        if not db.query(EmailMessage).filter(
                            EmailMessage.workspace_id == workspace.id,
                            EmailMessage.subject == subj,
                            EmailMessage.preview == text_val,
                        ).first():
                            db.add(
                                EmailMessage(
                                    workspace_id=workspace.id,
                                    sender=sender,
                                    sender_email=f"{cid}@slack.local",
                                    subject=subj,
                                    preview=text_val,
                                    body=text_val,
                                    tag="Slack",
                                    is_read=False,
                                )
                            )
                            imported += 1
            integ.last_synced_at = datetime.now(timezone.utc)
            db.commit()
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Slack sync failed: {exc}")

    return {"synced": imported, "message": f"Synced {imported} Slack channel messages."}


@router.post("/sync-whatsapp")
async def sync_openwa_messages(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    user, workspace = current
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == "whatsapp_business")
        .first()
    )
    if not integ or integ.status != "CONNECTED":
        raise HTTPException(
            status_code=400,
            detail="WhatsApp / OpenWA is not connected. Configure a reachable OpenWA Gateway URL in Integrations and verify connection first.",
        )
    cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
    return await sync_provider_data(integ, cred, db, user_id=user.id)


@router.post("/send-whatsapp")
async def send_openwa_message(
    req: OpenWASendRequest,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    integ, cred = _get_provider_cred(db, workspace.id, "whatsapp_business")
    base_url = "http://localhost:2785"
    api_key = ""
    if integ and isinstance(integ.scopes, list):
        ep = next((s[9:] for s in integ.scopes if isinstance(s, str) and s.startswith("endpoint:")), "")
        if ep:
            base_url = ep.rstrip("/")
    if cred and cred.encrypted_access_token:
        val = cred.encrypted_access_token.strip()
        if val.startswith("http://") or val.startswith("https://"):
            base_url = val.rstrip("/")
        elif not val.startswith("oauth-mcp:"):
            api_key = val

    headers = {"x-api-key": api_key} if api_key else {}
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(
                f"{base_url}/api/sendText",
                headers=headers,
                json={"chatId": req.to, "text": req.message},
            )
            resp.raise_for_status()
            return {"status": "SENT", "gateway": base_url}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"OpenWA send failed ({base_url}): {exc}")


@router.post("/sync-gmail")
async def sync_gmail_messages(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    user, workspace = current
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == "gmail")
        .first()
    )
    if not integ or integ.status != "CONNECTED":
        raise HTTPException(status_code=400, detail="Gmail is not connected. Connect Gmail with OAuth first.")
    cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
    return await sync_provider_data(integ, cred, db, user_id=user.id)


@router.post("/sync-discord")
async def sync_discord_messages(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == "discord")
        .first()
    )
    if not integ or integ.status != "CONNECTED":
        raise HTTPException(
            status_code=400,
            detail="Discord is not connected. Connect Discord via OAuth or Bot Token in Integrations first.",
        )
    cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
    tok = decrypt_secret(cred.encrypted_access_token) if cred else None
    if not tok:
        raise HTTPException(status_code=400, detail="Discord token missing.")

    auth_header = tok if tok.startswith("Bot ") else f"Bearer {tok}"
    bot_tok = tok if tok.startswith("Bot ") else (os.getenv("DISCORD_BOT_TOKEN") or "").strip()
    bot_auth = bot_tok if bot_tok.startswith("Bot ") else (f"Bot {bot_tok}" if bot_tok else None)
    imported = 0
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            guilds_resp = await client.get(
                "https://discord.com/api/v10/users/@me/guilds",
                headers={"Authorization": auth_header},
            )
            guilds_resp.raise_for_status()
            guilds = guilds_resp.json() or []
            for g in guilds[:10]:
                gname = str(g.get("name") or "Discord Server")[:80]
                gid = str(g.get("id") or "")
                channel_preview = f"Discord group / server • {gname}"

                # Fetch recent channel messages when a Bot token is available
                if bot_auth and gid:
                    ch_resp = await client.get(
                        f"https://discord.com/api/v10/guilds/{gid}/channels",
                        headers={"Authorization": bot_auth},
                    )
                    if ch_resp.status_code == 200:
                        text_channels = [c for c in ch_resp.json() if c.get("type") == 0][:2]
                        for ch in text_channels:
                            msg_resp = await client.get(
                                f"https://discord.com/api/v10/channels/{ch['id']}/messages?limit=8",
                                headers={"Authorization": bot_auth},
                            )
                            if msg_resp.status_code == 200:
                                for msg in msg_resp.json():
                                    author = ((msg.get("author") or {}).get("username") or "Member")[:80]
                                    content = (msg.get("content") or "Attachment / Embed")[:180]
                                    subj = f"Discord #{ch.get('name', 'general')} • {gname}"[:180]
                                    if not db.query(EmailMessage).filter(EmailMessage.workspace_id == workspace.id, EmailMessage.subject == subj, EmailMessage.preview == content).first():
                                        db.add(
                                            EmailMessage(
                                                workspace_id=workspace.id,
                                                sender=author,
                                                sender_email=f"{gid}@discord.local",
                                                subject=subj,
                                                preview=content,
                                                body=content,
                                                tag="Discord",
                                                is_read=False,
                                            )
                                        )
                                        imported += 1
                        continue

                if not db.query(EmailMessage).filter(EmailMessage.workspace_id == workspace.id, EmailMessage.sender_email == f"{gid}@discord.local", EmailMessage.subject == gname).first():
                    db.add(
                        EmailMessage(
                            workspace_id=workspace.id,
                            sender=gname,
                            sender_email=f"{gid}@discord.local",
                            subject=gname,
                            preview=channel_preview,
                            body=f"Connected Discord server/group: {gname}",
                            tag="Discord",
                            is_read=False,
                        )
                    )
                    imported += 1
            integ.last_synced_at = datetime.now(timezone.utc)
            db.commit()
    except httpx.HTTPStatusError as exc:
        raise HTTPException(status_code=502, detail=f"Discord API error ({exc.response.status_code})")
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Discord sync failed: {exc}")

    return {
        "synced": imported,
        "bot_connected": bool(bot_auth),
        "message": (
            f"Synced {imported} Discord channel messages."
            if bot_auth
            else f"Synced {imported} Discord servers. To read live channel chat messages, Discord requires a Bot Token (Bot ...) — add it in Integrations -> Discord -> Connect Token / URL."
        ),
    }


@router.post("/sync-slack")
async def sync_slack_messages(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == "slack")
        .first()
    )
    if not integ or integ.status != "CONNECTED":
        raise HTTPException(
            status_code=400,
            detail="Slack is not connected. Connect Slack via OAuth in Integrations first.",
        )
    cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
    tok = decrypt_secret(cred.encrypted_access_token) if cred else None
    if not tok:
        raise HTTPException(status_code=400, detail="Slack token missing.")

    imported = 0
    hdr = {"Authorization": f"Bearer {tok.strip()}"}
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            ch_resp = await client.get(
                "https://slack.com/api/conversations.list?types=public_channel,private_channel&limit=8",
                headers=hdr,
            )
            ch_resp.raise_for_status()
            ch_data = ch_resp.json()
            if not ch_data.get("ok"):
                raise HTTPException(status_code=400, detail=f"Slack error: {ch_data.get('error')}")

            for ch in (ch_data.get("channels") or [])[:5]:
                cid = ch.get("id")
                cname = ch.get("name") or "general"
                hist = await client.get(
                    f"https://slack.com/api/conversations.history?channel={cid}&limit=8",
                    headers=hdr,
                )
                if hist.status_code == 200 and hist.json().get("ok"):
                    for msg in hist.json().get("messages") or []:
                        text_val = (msg.get("text") or "").strip()[:180]
                        if not text_val:
                            continue
                        sender = str(msg.get("user") or "Slack Member")[:80]
                        subj = f"Slack #{cname}"[:180]
                        if not db.query(EmailMessage).filter(
                            EmailMessage.workspace_id == workspace.id,
                            EmailMessage.subject == subj,
                            EmailMessage.preview == text_val,
                        ).first():
                            db.add(
                                EmailMessage(
                                    workspace_id=workspace.id,
                                    sender=sender,
                                    sender_email=f"{cid}@slack.local",
                                    subject=subj,
                                    preview=text_val,
                                    body=text_val,
                                    tag="Slack",
                                    is_read=False,
                                )
                            )
                            imported += 1
            integ.last_synced_at = datetime.now(timezone.utc)
            db.commit()
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Slack sync failed: {exc}")

    return {"synced": imported, "message": f"Synced {imported} Slack channel messages."}
