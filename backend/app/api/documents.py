import re
import httpx
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List, Dict, Any
from datetime import datetime

from app.database.session import get_db
from app.auth.deps import get_current_user_and_workspace
from app.core.integration_security import decrypt_secret
from app.models.document import Document
from app.models.integration import Integration, IntegrationCredential
from app.schemas.base import BaseModel

router = APIRouter(prefix="/documents", tags=["Documents"])


class DocumentCreate(BaseModel):
    title: str
    category: str = "PERSONAL"
    doc_type: str = "Document"
    size_label: str = "—"
    url: Optional[str] = None
    summary: Optional[str] = None


class DocumentResponse(DocumentCreate):
    id: str
    workspace_id: str
    created_at: datetime
    updated_at: datetime


@router.get("", response_model=List[DocumentResponse])
def list_documents(
    category: Optional[str] = None,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    query = db.query(Document).filter(Document.workspace_id == workspace.id)
    if category:
        query = query.filter(Document.category == category)
    return query.order_by(Document.updated_at.desc()).all()


@router.post("", response_model=DocumentResponse)
def create_document(
    req: DocumentCreate,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    doc = Document(workspace_id=workspace.id, **req.model_dump())
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


@router.delete("/{id}")
def delete_document(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    doc = (
        db.query(Document)
        .filter(Document.id == id, Document.workspace_id == workspace.id)
        .first()
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    db.delete(doc)
    db.commit()
    return {"message": "Document deleted"}


def _extract_notion_blocks(results: List[Dict[str, Any]]) -> tuple[List[Dict[str, str]], str]:
    blocks: List[Dict[str, str]] = []
    lines: List[str] = []
    for b in results:
        btype = b.get("type", "paragraph")
        inner = b.get(btype) or {}
        rich = inner.get("rich_text") or []
        text_val = "".join(rt.get("plain_text", "") for rt in rich).strip()
        if not text_val:
            continue
        blocks.append({"type": btype, "text": text_val})
        if btype.startswith("heading_"):
            lines.append(f"## {text_val}")
        elif btype in ("bulleted_list_item", "numbered_list_item", "to_do"):
            lines.append(f"• {text_val}")
        else:
            lines.append(text_val)
    return blocks, "\n\n".join(lines)


@router.get("/{id}/preview")
async def preview_document(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    doc = (
        db.query(Document)
        .filter(Document.id == id, Document.workspace_id == workspace.id)
        .first()
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    blocks: List[Dict[str, str]] = []
    content = doc.summary or ""

    if doc.url and "notion." in doc.url.lower():
        m = re.search(r"([0-9a-fA-F]{32})(?:[?#]|$)", doc.url.replace("-", ""))
        if m:
            page_id = m.group(1)
            integ = (
                db.query(Integration)
                .filter(Integration.workspace_id == workspace.id, Integration.provider == "notion", Integration.status == "CONNECTED")
                .first()
            )
            cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first() if integ else None
            tok = decrypt_secret(cred.encrypted_access_token) if cred else None
            if tok:
                try:
                    async with httpx.AsyncClient(timeout=10.0) as client:
                        resp = await client.get(
                            f"https://api.notion.com/v1/blocks/{page_id}/children?page_size=60",
                            headers={"Authorization": f"Bearer {tok.strip()}", "Notion-Version": "2022-06-28"},
                        )
                        if resp.status_code == 200:
                            blocks, parsed_text = _extract_notion_blocks(resp.json().get("results", []))
                            if parsed_text:
                                content = parsed_text
                                doc.summary = parsed_text[:4000]
                                db.commit()
                except Exception:
                    pass

    return {
        "id": doc.id,
        "title": doc.title,
        "category": doc.category,
        "doc_type": doc.doc_type,
        "url": doc.url,
        "content": content or "No preview content available yet.",
        "blocks": blocks,
    }
