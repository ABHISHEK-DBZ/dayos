from typing import Optional, List
from datetime import datetime
from app.schemas.base import BaseModel

class ProjectBase(BaseModel):
    title: str
    description: Optional[str] = None
    category: str = "PERSONAL" # COLLEGE, HACKATHON, STARTUP, PERSONAL
    status: str = "ACTIVE"
    color: Optional[str] = "#7C3AED"
    deadline: Optional[datetime] = None

class ProjectCreate(ProjectBase):
    pass

class ProjectResponse(ProjectBase):
    id: str
    workspace_id: str
    progress_percent: int = 0
    task_count: int = 0
    completed_task_count: int = 0
    created_at: datetime


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: str = "TODO" # TODO, IN_PROGRESS, REVIEW, DONE
    priority: str = "MEDIUM" # LOW, MEDIUM, HIGH, URGENT
    due_date: Optional[datetime] = None
    estimated_minutes: Optional[int] = None
    project_id: Optional[str] = None
    source: str = "MANUAL"

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[datetime] = None
    estimated_minutes: Optional[int] = None
    is_completed: Optional[bool] = None
    project_id: Optional[str] = None

class TaskResponse(TaskBase):
    id: str
    workspace_id: str
    is_completed: bool
    created_at: datetime
    project_title: Optional[str] = None
