from typing import List, Optional
from datetime import datetime
from app.schemas.base import BaseModel
from app.schemas.work import TaskResponse
from app.schemas.calendar import CalendarEventResponse

class DashboardUserContext(BaseModel):
    full_name: str
    greeting: str
    date_formatted: str
    location: str
    weather_temperature: str
    week_number: int

class DashboardDeadline(BaseModel):
    id: str
    title: str
    type: str # HACKATHON, ASSIGNMENT, MEETING
    formatted_date: str

class DashboardRecentActivity(BaseModel):
    id: str
    title: str
    source: str # Gmail, Google Meet, Expense, etc.
    time_ago: str
    type: str # EMAIL, MEETING, EXPENSE, TASK

class DashboardFinanceSnapshot(BaseModel):
    spent_minor: int
    budget_minor: int
    expenses_minor: int
    income_minor: int
    savings_minor: int
    budget_used_percent: int

class DashboardOverviewResponse(BaseModel):
    user: DashboardUserContext
    daily_briefing: str
    weekly_progress_percent: int
    schedule: List[CalendarEventResponse]
    priority_tasks: List[TaskResponse]
    upcoming_deadlines: List[DashboardDeadline]
    finance_snapshot: DashboardFinanceSnapshot
    recent_activities: List[DashboardRecentActivity]
