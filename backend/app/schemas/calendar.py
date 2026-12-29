from typing import Optional, List, Dict, Any
from datetime import datetime
from app.schemas.base import BaseModel

class CalendarEventBase(BaseModel):
    title: str
    description: Optional[str] = None
    event_type: str = "PERSONAL" # CLASS, MEETING, HACKATHON, FOCUS, PERSONAL
    start_time: datetime
    end_time: datetime
    location: Optional[str] = None
    meet_url: Optional[str] = None
    is_all_day: bool = False
    project_id: Optional[str] = None

class CalendarEventCreate(CalendarEventBase):
    pass

class CalendarEventResponse(CalendarEventBase):
    id: str
    workspace_id: str
    created_at: datetime


class MeetingResponse(BaseModel):
    id: str
    workspace_id: str
    event_id: Optional[str] = None
    title: str
    platform: str
    summary: Optional[str] = None
    decisions: List[str] = []
    action_items: List[Dict[str, Any]] = []
    transcript_url: Optional[str] = None
    created_at: datetime
