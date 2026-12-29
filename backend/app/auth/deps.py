from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from typing import Optional

from app.database.session import get_db
from app.core.security import decode_access_token
from app.models.identity import User, Workspace, WorkspaceMember

security_scheme = HTTPBearer(auto_error=False)


def get_current_user_and_workspace(
    auth: Optional[HTTPAuthorizationCredentials] = Depends(security_scheme),
    db: Session = Depends(get_db),
) -> tuple[User, Workspace]:
    if not auth or not auth.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = decode_access_token(auth.credentials)
    user = None
    if payload and "sub" in payload:
        user = db.query(User).filter(User.id == payload["sub"]).first()

    if user:
        ws_id = payload.get("workspace_id") if payload else None
        if ws_id:
            workspace = (
                db.query(Workspace)
                .join(WorkspaceMember, WorkspaceMember.workspace_id == Workspace.id)
                .filter(
                    WorkspaceMember.user_id == user.id,
                    Workspace.id == ws_id,
                )
                .first()
            )
            if workspace:
                return user, workspace

        workspace = (
            db.query(Workspace)
            .join(WorkspaceMember, WorkspaceMember.workspace_id == Workspace.id)
            .filter(WorkspaceMember.user_id == user.id)
            .first()
        )
        if workspace:
            return user, workspace

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
