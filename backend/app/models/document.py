from sqlalchemy import Column, String, Text, DateTime, ForeignKey
from app.database.session import Base
from app.models.identity import generate_uuid, utc_now


class Document(Base):
    __tablename__ = "documents"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    category = Column(String(50), nullable=False, default="PERSONAL")  # COLLEGE, STARTUP, HACKATHON, PERSONAL
    doc_type = Column(String(100), nullable=False, default="Document")
    size_label = Column(String(50), nullable=False, default="—")
    url = Column(String(1024), nullable=True)
    summary = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)
