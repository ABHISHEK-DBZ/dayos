import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel as PydanticBaseModel
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timezone
from app.database.session import get_db
from app.auth.deps import get_current_user_and_workspace
from app.models.calendar import CalendarEvent, Meeting
from app.models.integration import Integration, IntegrationCredential
from app.core.integration_security import decrypt_secret
from app.services.integrations_service import sync_provider_data
from app.schemas.calendar import CalendarEventCreate, CalendarEventResponse, MeetingResponse

router = APIRouter(prefix="/calendar", tags=["Calendar & Meetings"])

@router.get("/events", response_model=List[CalendarEventResponse])
def list_calendar_events(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    query = db.query(CalendarEvent).filter(CalendarEvent.workspace_id == workspace.id)
    if start_date:
        query = query.filter(CalendarEvent.start_time >= start_date)
    if end_date:
        query = query.filter(CalendarEvent.end_time <= end_date)
    events = query.order_by(CalendarEvent.start_time.asc()).all()
    return [CalendarEventResponse.model_validate(e) for e in events]

@router.post("/events", response_model=CalendarEventResponse)
def create_calendar_event(
    req: CalendarEventCreate,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    event = CalendarEvent(
        workspace_id=workspace.id,
        project_id=req.project_id,
        title=req.title,
        description=req.description,
        event_type=req.event_type,
        start_time=req.start_time,
        end_time=req.end_time,
        location=req.location,
        meet_url=req.meet_url,
        is_all_day=req.is_all_day
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return CalendarEventResponse.model_validate(event)

@router.get("/meetings", response_model=List[MeetingResponse])
def list_meetings(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    meetings = (
        db.query(Meeting)
        .filter(Meeting.workspace_id == workspace.id)
        .order_by(Meeting.created_at.desc())
        .all()
    )
    return [MeetingResponse.model_validate(m) for m in meetings]


class MeetingCreateRequest(PydanticBaseModel):
    title: str
    platform: str = "GOOGLE_MEET"
    summary: Optional[str] = None
    meet_url: Optional[str] = None


@router.post("/meetings", response_model=MeetingResponse)
def create_meeting(
    req: MeetingCreateRequest,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    meeting = Meeting(
        workspace_id=workspace.id,
        title=req.title,
        platform=req.platform,
        summary=req.summary or f"{req.platform.replace('_', ' ').title()} session",
        decisions=[],
        action_items=[],
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)
    return MeetingResponse.model_validate(meeting)


@router.post("/sync-google")
async def sync_google_calendar(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == "google_calendar", Integration.status == "CONNECTED")
        .first()
    )
    if not integ:
        raise HTTPException(status_code=400, detail="Google Calendar is not connected. Click Connect MCP in Integrations first.")
    cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
    if not cred or not cred.encrypted_access_token:
        raise HTTPException(status_code=400, detail="Google Calendar token missing.")
    tok = decrypt_secret(cred.encrypted_access_token) or ""

    imported = 0
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                "https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=15&singleEvents=true",
                headers={"Authorization": f"Bearer {tok.strip()}"},
            )
            resp.raise_for_status()
            for item in resp.json().get("items", []):
                title = item.get("summary") or "Google Calendar Event"
                start_raw = (item.get("start") or {}).get("dateTime") or (item.get("start") or {}).get("date")
                end_raw = (item.get("end") or {}).get("dateTime") or (item.get("end") or {}).get("date")
                if not start_raw:
                    continue
                start_dt = datetime.fromisoformat(start_raw.replace("Z", "+00:00"))
                end_dt = datetime.fromisoformat(end_raw.replace("Z", "+00:00")) if end_raw else start_dt
                exists = (
                    db.query(CalendarEvent)
                    .filter(CalendarEvent.workspace_id == workspace.id, CalendarEvent.title == title, CalendarEvent.start_time == start_dt)
                    .first()
                )
                if not exists:
                    db.add(
                        CalendarEvent(
                            workspace_id=workspace.id,
                            title=title,
                            description=item.get("description") or "Synced from Google Calendar",
                            event_type="MEETING",
                            start_time=start_dt,
                            end_time=end_dt,
                            location=item.get("location"),
                            meet_url=item.get("hangoutLink"),
                        )
                    )
                    imported += 1
            integ.last_synced_at = datetime.now(timezone.utc)
            db.commit()
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Google Calendar sync failed: {exc}")

    return {"synced": imported}


@router.post("/sync-notion")
async def sync_notion_calendar(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == "notion", Integration.status == "CONNECTED")
        .first()
    )
    if not integ:
        raise HTTPException(status_code=400, detail="Notion is not connected. Click Connect MCP in Integrations first.")
    cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
    if not cred or not cred.encrypted_access_token:
        raise HTTPException(status_code=400, detail="Notion token missing.")
    tok = decrypt_secret(cred.encrypted_access_token) or ""

    imported = 0
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                "https://api.notion.com/v1/search",
                headers={
                    "Authorization": f"Bearer {tok.strip()}",
                    "Notion-Version": "2022-06-28",
                    "Content-Type": "application/json",
                },
                json={"page_size": 10},
            )
            resp.raise_for_status()
            for item in resp.json().get("results", []):
                title = "Notion Page"
                props = item.get("properties") or {}
                for prop_val in props.values():
                    if isinstance(prop_val, dict) and prop_val.get("type") == "title":
                        arr = prop_val.get("title") or []
                        if arr:
                            title = "".join(t.get("plain_text", "") for t in arr) or title
                        break
                now_dt = datetime.now(timezone.utc)
                exists = (
                    db.query(CalendarEvent)
                    .filter(CalendarEvent.workspace_id == workspace.id, CalendarEvent.title == f"Notion: {title}")
                    .first()
                )
                if not exists:
                    db.add(
                        CalendarEvent(
                            workspace_id=workspace.id,
                            title=f"Notion: {title[:90]}",
                            description="Synced from Notion workspace",
                            event_type="FOCUS",
                            start_time=now_dt,
                            end_time=now_dt,
                            meet_url=item.get("url"),
                        )
                    )
                    imported += 1
            integ.last_synced_at = datetime.now(timezone.utc)
            db.commit()
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Notion sync failed: {exc}")

    return {"synced": imported}
