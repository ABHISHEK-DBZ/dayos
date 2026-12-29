import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime, ForeignKey
from app.database.session import Base
from app.models.identity import generate_uuid, utc_now

class Contact(Base):
    __tablename__ = "contacts"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=True)
    phone = Column(String(50), nullable=True)
    organization = Column(String(255), nullable=True)
    role = Column(String(255), nullable=True)
    category = Column(String(50), default="PROFESSIONAL") # COLLEGE, PROFESSIONAL, HACKATHON, FRIEND
    notes = Column(Text, nullable=True)
    last_contacted_at = Column(DateTime(timezone=True), nullable=True)
    next_followup_date = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)


class ContactInteraction(Base):
    __tablename__ = "contact_interactions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    contact_id = Column(String(36), ForeignKey("contacts.id"), nullable=False, index=True)
    interaction_type = Column(String(50), nullable=False) # MEETING, EMAIL, CALL, WHATSAPP
    summary = Column(Text, nullable=False)
    happened_at = Column(DateTime(timezone=True), default=utc_now)

