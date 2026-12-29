from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from app.database.session import get_db
from app.auth.deps import get_current_user_and_workspace
from app.models.work import Task, Project
from app.models.calendar import CalendarEvent
from app.models.finance import Transaction
from app.schemas.dashboard import DashboardOverviewResponse
from app.schemas.work import TaskResponse
from app.schemas.calendar import CalendarEventResponse

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/overview", response_model=DashboardOverviewResponse)
def get_dashboard_overview(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    user, workspace = current

    # 1. Schedule events
    events = (
        db.query(CalendarEvent)
        .filter(CalendarEvent.workspace_id == workspace.id)
        .order_by(CalendarEvent.start_time.asc())
        .all()
    )

    # 2. Priority tasks
    tasks = (
        db.query(Task)
        .filter(Task.workspace_id == workspace.id)
        .order_by(Task.is_completed.asc(), Task.due_date.asc())
        .all()
    )

    now = datetime.now(timezone.utc)

    def as_utc(dt: datetime) -> datetime:
        return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt.astimezone(timezone.utc)

    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    month_txs = (
        db.query(Transaction)
        .filter(
            Transaction.workspace_id == workspace.id,
            Transaction.transaction_date >= month_start,
        )
        .all()
    )

    budget_minor = 2500000  # ₹25,000 in paise
    expenses_minor = sum(t.amount_minor for t in month_txs if t.transaction_type == "EXPENSE")
    income_minor = sum(t.amount_minor for t in month_txs if t.transaction_type == "INCOME")
    savings_minor = income_minor - expenses_minor

    done = sum(1 for t in tasks if t.is_completed)
    weekly_progress = int(done / len(tasks) * 100) if tasks else 0

    def fmt_due(dt: datetime) -> str:
        return dt.strftime("Due - %b %d")

    project_categories = {
        p.id: p.category
        for p in db.query(Project).filter(Project.workspace_id == workspace.id).all()
    }
    deadlines = [
        {
            "id": t.id,
            "title": t.title,
            "type": project_categories.get(t.project_id, "TASK"),
            "formatted_date": fmt_due(t.due_date),
        }
        for t in tasks
        if t.due_date and not t.is_completed
    ][:3]
    upcoming_events = [e for e in events if e.start_time and as_utc(e.start_time) >= now][:3]
    for e in upcoming_events:
        if len(deadlines) >= 3:
            break
        deadlines.append({
            "id": e.id,
            "title": e.title,
            "type": e.event_type,
            "formatted_date": e.start_time.strftime("Meeting - %b %d"),
        })

    def time_ago(dt: datetime) -> str:
        delta = now - as_utc(dt)
        minutes = int(delta.total_seconds() // 60)
        if minutes < 60:
            return f"{max(minutes, 0)} min ago"
        if minutes < 1440:
            return f"{minutes // 60} hr ago"
        return f"{minutes // 1440} d ago"

    recent_txs = sorted(month_txs, key=lambda t: t.transaction_date, reverse=True)[:3]
    activities = [
        {
            "id": t.id,
            "title": f"{'₹' + format(round(t.amount_minor / 100), ',')} - {t.description}",
            "source": f"{t.category} - {time_ago(t.transaction_date)}",
            "time_ago": time_ago(t.transaction_date),
            "type": "EXPENSE" if t.transaction_type == "EXPENSE" else "INCOME",
        }
        for t in recent_txs
    ]

    hour = now.hour
    greeting_word = "Good Morning" if hour < 12 else "Good Afternoon" if hour < 17 else "Good Evening"
    high_priority = sum(1 for t in tasks if not t.is_completed and t.priority in ("HIGH", "URGENT"))

    return {
        "user": {
            "full_name": user.full_name,
            "greeting": f"{greeting_word}, {user.full_name}",
            "date_formatted": now.strftime("%a, %b %d, %Y"),
            "location": "Patna",
            "weather_temperature": "24°C",
            "week_number": now.isocalendar().week,
        },
        "daily_briefing": (
            f"You have {len(events)} scheduled events, {high_priority} high-priority "
            f"task{'s' if high_priority != 1 else ''} pending, and a {weekly_progress}% "
            f"completion rate this workspace."
        ),
        "weekly_progress_percent": weekly_progress,
        "schedule": [CalendarEventResponse.model_validate(e) for e in events],
        "priority_tasks": [TaskResponse.model_validate(t) for t in tasks],
        "upcoming_deadlines": deadlines,
        "finance_snapshot": {
            "spent_minor": expenses_minor,
            "budget_minor": budget_minor,
            "expenses_minor": expenses_minor,
            "income_minor": income_minor,
            "savings_minor": savings_minor,
            "budget_used_percent": int(expenses_minor / budget_minor * 100) if budget_minor else 0,
        },
        "recent_activities": activities,
    }
