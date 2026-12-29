import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Boolean, JSON
from sqlalchemy.orm import relationship
from app.database.session import Base
from app.models.identity import generate_uuid, utc_now

class CalendarEvent(Base):
    __tablename__ = "calendar_events"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    event_type = Column(String(50), nullable=False, default="PERSONAL") # CLASS, MEETING, HACKATHON, FOCUS, PERSONAL
    start_time = Column(DateTime(timezone=True), nullable=False, index=True)
    end_time = Column(DateTime(timezone=True), nullable=False)
    location = Column(String(255), nullable=True)
    meet_url = Column(String(1024), nullable=True)
    is_all_day = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)


class Meeting(Base):
    __tablename__ = "meetings"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    event_id = Column(String(36), ForeignKey("calendar_events.id"), nullable=True)
    title = Column(String(255), nullable=False)
    platform = Column(String(50), default="GOOGLE_MEET") # GOOGLE_MEET, ZOOM, DISCORD, IN_PERSON
    summary = Column(Text, nullable=True)
    decisions = Column(JSON, default=list)
    action_items = Column(JSON, default=list)
    transcript_url = Column(String(1024), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)

