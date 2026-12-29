from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Boolean
from app.database.session import Base
from app.models.identity import generate_uuid, utc_now


class EmailMessage(Base):
    __tablename__ = "email_messages"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    sender = Column(String(255), nullable=False)
    sender_email = Column(String(255), nullable=False)
    subject = Column(String(500), nullable=False)
    preview = Column(Text, nullable=False)
    body = Column(Text, nullable=True)
    tag = Column(String(50), nullable=False, default="PERSONAL")  # HACKATHON, COLLEGE, STARTUP, PERSONAL
    is_read = Column(Boolean, default=False)
    reply_body = Column(Text, nullable=True)
    replied_at = Column(DateTime(timezone=True), nullable=True)
    received_at = Column(DateTime(timezone=True), default=utc_now, index=True)
