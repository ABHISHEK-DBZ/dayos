from fastapi import APIRouter, Depends, HTTPException
from pydantic import Field
from sqlalchemy.orm import Session
from typing import Optional, List

from app.database.session import get_db
from app.auth.deps import get_current_user_and_workspace
from app.models.crm import Contact
from app.schemas.base import BaseModel

router = APIRouter(prefix="/contacts", tags=["Contacts"])


class ContactCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    email: Optional[str] = None
    phone: Optional[str] = None
    organization: Optional[str] = None
    role: Optional[str] = None
    category: str = "PROFESSIONAL"
    notes: Optional[str] = None


class ContactResponse(ContactCreate):
    id: str
    workspace_id: str


@router.get("", response_model=List[ContactResponse])
def list_contacts(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    return (
        db.query(Contact)
        .filter(Contact.workspace_id == workspace.id)
        .order_by(Contact.name.asc())
        .all()
    )


@router.post("", response_model=ContactResponse)
def create_contact(
    req: ContactCreate,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    contact = Contact(workspace_id=workspace.id, **req.model_dump())
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact


@router.delete("/{id}")
def delete_contact(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    contact = (
        db.query(Contact)
        .filter(Contact.id == id, Contact.workspace_id == workspace.id)
        .first()
    )
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    db.delete(contact)
    db.commit()
    return {"message": "Contact deleted"}
