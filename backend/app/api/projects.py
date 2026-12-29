import json
import re
from datetime import datetime, timezone
import httpx
from dateutil import parser as dateutil_parser
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel as PydanticBaseModel
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from app.database.session import get_db
from app.auth.deps import get_current_user_and_workspace
from app.models.work import Project, Task
from app.schemas.work import ProjectCreate, ProjectResponse

router = APIRouter(prefix="/projects", tags=["Projects"])

@router.get("", response_model=List[ProjectResponse])
def list_projects(
    category: Optional[str] = None,
    status: Optional[str] = None,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    query = db.query(Project).filter(Project.workspace_id == workspace.id)
    if category:
        query = query.filter(Project.category == category)
    if status:
        query = query.filter(Project.status == status)
    projects = query.order_by(Project.created_at.asc()).all()

    response_items = []
    for p in projects:
        total_tasks = db.query(func.count(Task.id)).filter(Task.project_id == p.id).scalar() or 0
        completed_tasks = (
            db.query(func.count(Task.id))
            .filter(Task.project_id == p.id, Task.is_completed == True)
            .scalar() or 0
        )
        progress = int((completed_tasks / total_tasks * 100)) if total_tasks > 0 else 0

        item = ProjectResponse(
            id=p.id,
            workspace_id=p.workspace_id,
            title=p.title,
            description=p.description,
            category=p.category,
            status=p.status,
            color=p.color,
            deadline=p.deadline,
            progress_percent=progress,
            task_count=total_tasks,
            completed_task_count=completed_tasks,
            created_at=p.created_at
        )
        response_items.append(item)

    return response_items


class HackathonUrlRequest(PydanticBaseModel):
    url: str


@router.post("/fetch-hackathon-url")
async def fetch_hackathon_url(
    req: HackathonUrlRequest,
    current=Depends(get_current_user_and_workspace),
):
    url = req.url.strip()
    if not (url.startswith("http://") or url.startswith("https://")):
        raise HTTPException(status_code=400, detail="Please enter a valid http/https URL")

    try:
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            resp = await client.get(url, headers={"User-Agent": "Mozilla/5.0 DAYOS-Bot/1.0"})
            html = resp.text[:120000]
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Could not fetch URL: {exc}")

    def _meta(prop: str) -> Optional[str]:
        m = re.search(
            rf'<meta[^>]+(?:property|name)=["\']{re.escape(prop)}["\'][^>]+content=["\']([^"\']+)["\']',
            html,
            re.IGNORECASE,
        )
        return m.group(1).strip() if m else None

    title_match = re.search(r"<title[^>]*>(.*?)</title>", html, re.IGNORECASE | re.DOTALL)
    title = _meta("og:title") or (re.sub(r"\s+", " ", title_match.group(1)).strip() if title_match else "Hackathon Sprint")
    description = _meta("og:description") or _meta("description") or f"Imported from {url}"

    # Extract deadline date from JSON-LD, meta tags, or text near deadline keywords
    deadline_dt: Optional[datetime] = None

    def _try_parse_date(raw: Optional[str]) -> Optional[datetime]:
        if not raw:
            return None
        try:
            dt = dateutil_parser.parse(raw.strip(), fuzzy=True)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt
        except Exception:
            return None

    for ld_raw in re.findall(r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', html, re.IGNORECASE | re.DOTALL):
        try:
            ld = json.loads(ld_raw)
            items = ld if isinstance(ld, list) else [ld]
            for obj in items:
                if isinstance(obj, dict):
                    for key in ("endDate", "submissionDeadline", "validThrough", "startDate"):
                        if obj.get(key):
                            deadline_dt = _try_parse_date(str(obj[key]))
                            if deadline_dt:
                                break
                if deadline_dt:
                    break
        except Exception:
            pass
        if deadline_dt:
            break

    if not deadline_dt:
        for prop in ("event:end_time", "deadline", "end_date", "endDate"):
            cand = _meta(prop)
            if cand:
                deadline_dt = _try_parse_date(cand)
                if deadline_dt:
                    break

    if not deadline_dt:
        plain = re.sub(r"<[^>]+>", " ", html)
        plain = re.sub(r"\s+", " ", plain)
        for m in re.finditer(
            r"(?:deadline|submission\s+ends|ends\s+on|closes\s+on|submit\s+by|end\s+date|registration\s+ends)[^a-zA-Z0-9]{0,12}([A-Za-z0-9,\s/\-:]+\b20\d{2}\b)",
            plain,
            re.IGNORECASE,
        ):
            deadline_dt = _try_parse_date(m.group(1)[:40])
            if deadline_dt:
                break

    now_utc = datetime.now(timezone.utc)
    if deadline_dt:
        suggested_days = int((deadline_dt - now_utc).days)
        is_ended = deadline_dt < now_utc
        deadline_iso = deadline_dt.isoformat()
        deadline_label = deadline_dt.strftime("%b %d, %Y")
    else:
        suggested_days = 7
        is_ended = False
        deadline_iso = None
        deadline_label = None

    return {
        "title": title[:120],
        "description": description[:400],
        "url": url,
        "suggested_days": suggested_days,
        "deadline_iso": deadline_iso,
        "deadline_label": deadline_label,
        "is_ended": is_ended,
    }

@router.post("", response_model=ProjectResponse)
def create_project(
    req: ProjectCreate,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    project = Project(
        workspace_id=workspace.id,
        title=req.title,
        description=req.description,
        category=req.category,
        status=req.status,
        color=req.color,
        deadline=req.deadline
    )
    db.add(project)
    db.commit()
    db.refresh(project)

    return ProjectResponse(
        id=project.id,
        workspace_id=project.workspace_id,
        title=project.title,
        description=project.description,
        category=project.category,
        status=project.status,
        color=project.color,
        deadline=project.deadline,
        progress_percent=0,
        task_count=0,
        completed_task_count=0,
        created_at=project.created_at
    )


@router.delete("/{id}")
def delete_project(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    project = db.query(Project).filter(Project.id == id, Project.workspace_id == workspace.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    db.query(Task).filter(Task.project_id == project.id, Task.workspace_id == workspace.id).delete()
    db.delete(project)
    db.commit()
    return {"deleted": True, "id": id}
