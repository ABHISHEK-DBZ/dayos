import io
import re
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List

from app.database.session import get_db
from app.auth.deps import get_current_user_and_workspace
from app.models.academic import Course
from app.models.document import Document
from app.schemas.base import BaseModel

router = APIRouter(prefix="/academic", tags=["Academics"])


class CourseCreate(BaseModel):
    code: str
    name: str
    faculty: Optional[str] = None
    room: Optional[str] = None
    timing: Optional[str] = None
    attendance_percent: int = 0
    assignments_pending: int = 0


class CourseResponse(CourseCreate):
    id: str
    workspace_id: str


@router.get("/courses", response_model=List[CourseResponse])
def list_courses(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    return (
        db.query(Course)
        .filter(Course.workspace_id == workspace.id)
        .order_by(Course.created_at.asc())
        .all()
    )


@router.post("/courses", response_model=CourseResponse)
def create_course(
    req: CourseCreate,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    course = Course(workspace_id=workspace.id, **req.model_dump())
    db.add(course)
    db.commit()
    db.refresh(course)
    return course


def _extract_uploaded_text(filename: str, raw: bytes) -> str:
    lower = (filename or "").lower()
    if lower.endswith(".pdf"):
        try:
            from pypdf import PdfReader
            reader = PdfReader(io.BytesIO(raw))
            return "\n".join((page.extract_text() or "") for page in reader.pages).strip()
        except Exception:
            pass
    elif lower.endswith(".docx"):
        try:
            import docx
            doc = docx.Document(io.BytesIO(raw))
            return "\n".join(p.text for p in doc.paragraphs if p.text.strip()).strip()
        except Exception:
            pass
    return raw.decode("utf-8", errors="ignore").strip()


@router.post("/courses/analyze-upload")
async def analyze_and_create_course(
    file: UploadFile = File(...),
    course_name: Optional[str] = Form(None),
    course_code: Optional[str] = Form(None),
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    text = _extract_uploaded_text(file.filename or "syllabus.txt", raw)
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]

    # Structured extraction from syllabus/notes
    code_match = re.search(r"\b([A-Z]{2,5}[-\s]?\d{3,4})\b", text)
    detected_code = (course_code or (code_match.group(1).replace(" ", "") if code_match else "CS101")).upper()

    base_filename = (file.filename or "Course").rsplit(".", 1)[0].replace("_", " ").replace("-", " ")
    detected_name = course_name or (lines[0][:90] if lines else base_filename)

    faculty_match = re.search(r"(?:faculty|instructor|professor|prof\.?)[:\s-]+([^\n]{3,60})", text, re.IGNORECASE)
    faculty = faculty_match.group(1).strip() if faculty_match else None

    room_match = re.search(r"(?:room|hall|lab)[:\s-]+([A-Za-z0-9\-\s]{2,25})", text, re.IGNORECASE)
    room = room_match.group(1).strip() if room_match else None

    topics = [ln for ln in lines[1:12] if 4 < len(ln) < 120]
    structured_summary = "\n".join(f"- {t}" for t in topics) if topics else (text[:600] or "Uploaded course syllabus")

    course = Course(
        workspace_id=workspace.id,
        code=detected_code,
        name=detected_name,
        faculty=faculty,
        room=room,
        timing="Uploaded Syllabus",
        attendance_percent=100,
        assignments_pending=0,
    )
    db.add(course)

    note = Document(
        workspace_id=workspace.id,
        title=f"{detected_code} • {detected_name} (Analyzed)",
        category="COLLEGE",
        doc_type=(file.filename or "PDF").split(".")[-1].upper(),
        summary=structured_summary[:1500],
    )
    db.add(note)
    db.commit()
    db.refresh(course)
    db.refresh(note)

    return {
        "course": CourseResponse.model_validate(course),
        "note_id": note.id,
        "extracted_topics": topics,
        "summary": structured_summary,
    }


@router.delete("/courses/{id}")
def delete_course(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    course = db.query(Course).filter(Course.id == id, Course.workspace_id == workspace.id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    db.delete(course)
    db.commit()
    return {"deleted": True, "id": id}
