import time
from collections import defaultdict, deque
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.identity import User, Workspace, WorkspaceMember
from app.models.finance import FinancialAccount
from app.schemas.auth import (
    UserRegister,
    UserLogin,
    TokenResponse,
    UserResponse,
    ProfileUpdate,
    PasswordChangeRequest,
    WorkspaceCreateRequest,
)
from app.auth.deps import get_current_user_and_workspace

router = APIRouter(prefix="/auth", tags=["Authentication"])

# Pre-computed dummy hash for constant-time login checks when email is unknown
_DUMMY_HASH = get_password_hash("dayos_timing_guard_placeholder_1")

# Sliding-window in-memory rate limiter for auth endpoints (12 attempts / 15 min per IP)
_AUTH_WINDOW_SECONDS = 900
_AUTH_MAX_ATTEMPTS = 12
_auth_attempts: dict[str, deque[float]] = defaultdict(deque)


def _enforce_auth_rate_limit(request: Request) -> None:
    client_ip = request.client.host if request.client else "unknown"
    now = time.monotonic()
    bucket = _auth_attempts[client_ip]
    while bucket and now - bucket[0] > _AUTH_WINDOW_SECONDS:
        bucket.popleft()
    if len(bucket) >= _AUTH_MAX_ATTEMPTS:
        retry_after = max(1, int(_AUTH_WINDOW_SECONDS - (now - bucket[0])))
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many authentication attempts. Please try again shortly.",
            headers={"Retry-After": str(retry_after)},
        )
    bucket.append(now)


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(req: UserRegister, request: Request, db: Session = Depends(get_db)):
    _enforce_auth_rate_limit(request)

    existing = db.query(User).filter(User.email == req.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    user = User(
        email=req.email,
        hashed_password=get_password_hash(req.password),
        full_name=req.full_name,
    )
    db.add(user)
    db.flush()

    slug_base = "".join(ch if ch.isalnum() else "-" for ch in req.full_name.lower()).strip("-") or "user"
    workspace = Workspace(
        owner_id=user.id,
        name=f"{req.full_name}'s Workspace",
        slug=f"{slug_base}-{user.id[:6]}",
    )
    db.add(workspace)
    db.flush()

    member = WorkspaceMember(
        workspace_id=workspace.id,
        user_id=user.id,
        role="OWNER",
    )
    db.add(member)

    wallet = FinancialAccount(
        workspace_id=workspace.id,
        name="Primary Wallet",
        account_type="WALLET",
        balance_minor=0,
        currency="INR",
    )
    db.add(wallet)
    db.commit()

    token = create_access_token({"sub": user.id, "workspace_id": workspace.id})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "active_workspace_id": workspace.id,
        },
    }


@router.post("/login", response_model=TokenResponse)
def login(req: UserLogin, request: Request, db: Session = Depends(get_db)):
    _enforce_auth_rate_limit(request)

    user = db.query(User).filter(User.email == req.email).first()
    if not user:
        verify_password(req.password, _DUMMY_HASH)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not verify_password(req.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    workspace = (
        db.query(Workspace)
        .join(WorkspaceMember, WorkspaceMember.workspace_id == Workspace.id)
        .filter(WorkspaceMember.user_id == user.id)
        .first()
    )
    ws_id = workspace.id if workspace else ""

    token = create_access_token({"sub": user.id, "workspace_id": ws_id})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "active_workspace_id": ws_id,
        },
    }


@router.post("/logout")
def logout():
    return {"status": "signed_out"}


@router.get("/me", response_model=UserResponse)
def get_me(current=Depends(get_current_user_and_workspace)):
    user, workspace = current
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "avatar_url": user.avatar_url,
        "active_workspace_id": workspace.id,
        "workspace_name": workspace.name,
    }


@router.patch("/me", response_model=UserResponse)
def update_me(
    req: ProfileUpdate,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    user, workspace = current
    if req.full_name is not None:
        user.full_name = " ".join(req.full_name.strip().split())
    if req.workspace_name is not None:
        workspace.name = " ".join(req.workspace_name.strip().split())
    db.commit()
    db.refresh(user)
    db.refresh(workspace)
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "avatar_url": user.avatar_url,
        "active_workspace_id": workspace.id,
        "workspace_name": workspace.name,
    }


@router.post("/change-password")
def change_password(
    req: PasswordChangeRequest,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    user, _ = current
    if not verify_password(req.current_password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect",
        )
    user.hashed_password = get_password_hash(req.new_password)
    db.commit()
    return {"status": "password_updated"}


@router.get("/workspaces")
def list_workspaces(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    user, active_ws = current
    rows = (
        db.query(Workspace, WorkspaceMember.role)
        .join(WorkspaceMember, WorkspaceMember.workspace_id == Workspace.id)
        .filter(WorkspaceMember.user_id == user.id)
        .order_by(Workspace.created_at.asc())
        .all()
    )
    return [
        {
            "id": ws.id,
            "name": ws.name,
            "slug": ws.slug,
            "role": role,
            "is_active": ws.id == active_ws.id,
        }
        for ws, role in rows
    ]


@router.post("/workspaces", status_code=status.HTTP_201_CREATED)
def create_workspace(
    req: WorkspaceCreateRequest,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    user, _ = current
    slug_base = "".join(ch if ch.isalnum() else "-" for ch in req.name.lower()).strip("-") or "ws"
    workspace = Workspace(
        owner_id=user.id,
        name=req.name,
        slug=f"{slug_base}-{user.id[:6]}-{int(time.time()) % 10000}",
    )
    db.add(workspace)
    db.flush()

    db.add(WorkspaceMember(workspace_id=workspace.id, user_id=user.id, role="OWNER"))
    db.add(
        FinancialAccount(
            workspace_id=workspace.id,
            name="Primary Wallet",
            account_type="WALLET",
            balance_minor=0,
            currency="INR",
        )
    )
    db.commit()

    token = create_access_token({"sub": user.id, "workspace_id": workspace.id})
    return {
        "access_token": token,
        "workspace": {
            "id": workspace.id,
            "name": workspace.name,
            "slug": workspace.slug,
            "role": "OWNER",
            "is_active": True,
        },
    }


@router.post("/workspaces/{workspace_id}/switch")
def switch_workspace(
    workspace_id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    user, _ = current
    row = (
        db.query(Workspace, WorkspaceMember.role)
        .join(WorkspaceMember, WorkspaceMember.workspace_id == Workspace.id)
        .filter(WorkspaceMember.user_id == user.id, Workspace.id == workspace_id)
        .first()
    )
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found or access denied",
        )
    ws, role = row
    token = create_access_token({"sub": user.id, "workspace_id": ws.id})
    return {
        "access_token": token,
        "workspace": {
            "id": ws.id,
            "name": ws.name,
            "slug": ws.slug,
            "role": role,
            "is_active": True,
        },
    }
