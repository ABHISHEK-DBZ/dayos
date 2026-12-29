from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.session import get_db
from app.auth.deps import get_current_user_and_workspace
from app.models.work import Task, Project
from app.schemas.work import TaskCreate, TaskUpdate, TaskResponse

router = APIRouter(prefix="/tasks", tags=["Tasks"])

@router.get("", response_model=List[TaskResponse])
def list_tasks(
    status: Optional[str] = None,
    priority: Optional[str] = None,
    project_id: Optional[str] = None,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    query = db.query(Task).filter(Task.workspace_id == workspace.id)

    if status:
        query = query.filter(Task.status == status)
    if priority:
        query = query.filter(Task.priority == priority)
    if project_id:
        query = query.filter(Task.project_id == project_id)

    tasks = query.order_by(Task.is_completed.asc(), Task.due_date.asc()).all()

    response_items = []
    for t in tasks:
        p_title = None
        if t.project_id:
            proj = db.query(Project.title).filter(Project.id == t.project_id).first()
            p_title = proj[0] if proj else None

        item = TaskResponse.model_validate(t)
        item.project_title = p_title
        response_items.append(item)

    return response_items

@router.post("", response_model=TaskResponse)
def create_task(
    req: TaskCreate,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    task = Task(
        workspace_id=workspace.id,
        title=req.title,
        description=req.description,
        status=req.status,
        priority=req.priority,
        due_date=req.due_date,
        estimated_minutes=req.estimated_minutes,
        project_id=req.project_id,
        source=req.source,
        is_completed=req.status == "DONE"
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return TaskResponse.model_validate(task)

@router.patch("/{id}", response_model=TaskResponse)
def update_task(
    id: str,
    req: TaskUpdate,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    task = db.query(Task).filter(Task.id == id, Task.workspace_id == workspace.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    update_data = req.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(task, key, value)

    # Keep status and is_completed in sync no matter which one the client sent.
    if "status" in update_data:
        task.is_completed = task.status == "DONE"
    if "is_completed" in update_data:
        if task.is_completed:
            task.status = "DONE"
        elif task.status == "DONE":
            task.status = "TODO"

    db.commit()
    db.refresh(task)
    return TaskResponse.model_validate(task)

@router.delete("/{id}")
def delete_task(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    task = db.query(Task).filter(Task.id == id, Task.workspace_id == workspace.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    db.delete(task)
    db.commit()
    return {"message": "Task deleted successfully"}
