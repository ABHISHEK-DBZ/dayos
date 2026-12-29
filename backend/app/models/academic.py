from sqlalchemy import Column, String, Integer, DateTime, ForeignKey
from app.database.session import Base
from app.models.identity import generate_uuid, utc_now


class Course(Base):
    __tablename__ = "courses"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    code = Column(String(50), nullable=False)
    name = Column(String(255), nullable=False)
    faculty = Column(String(255), nullable=True)
    room = Column(String(100), nullable=True)
    timing = Column(String(255), nullable=True)
    attendance_percent = Column(Integer, default=0)
    assignments_pending = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), default=utc_now)
