import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.database.session import engine, Base, SessionLocal
from app.database.seed import seed_initial_data
import app.models # load all models

from app.api.auth import router as auth_router
from app.api.dashboard import router as dashboard_router
from app.api.tasks import router as tasks_router
from app.api.projects import router as projects_router
from app.api.calendar import router as calendar_router
from app.api.finance import router as finance_router
from app.api.ai import router as ai_router
from app.api.automations import router as automations_router
from app.api.integrations import router as integrations_router
from app.api.oauth_integrations import router as oauth_integrations_router
from app.api.sync import router as sync_router
from app.api.contacts import router as contacts_router
from app.api.documents import router as documents_router
from app.api.inbox import router as inbox_router
from app.api.academic import router as academic_router
from app.api.music import router as music_router
from app.api.events import router as events_router, publish

from sqlalchemy import text

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables
    Base.metadata.create_all(bind=engine)

    # Idempotent schema upgrade for integrations columns on existing SQLite/Postgres DBs
    upgrade_cols = [
        ("connected_account", "VARCHAR(255)"),
        ("last_error", "TEXT"),
        ("health_status", "VARCHAR(50)"),
        ("last_health_check_at", "DATETIME"),
        ("token_expires_at", "DATETIME"),
        ("config_json", "JSON"),
    ]
    with engine.begin() as conn:
        for col_name, col_type in upgrade_cols:
            try:
                conn.execute(text(f"ALTER TABLE integrations ADD COLUMN {col_name} {col_type}"))
            except Exception:
                pass
        try:
            conn.execute(text("ALTER TABLE documents ADD COLUMN summary TEXT"))
        except Exception:
            pass

    # Seed baseline data
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()

    yield

app = FastAPI(
    title="DAYOS API",
    description="DAYOS — Personal AI Executive Operating System API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration (explicit local, Capacitor & configured cloud origins)
_extra_origins = [
    o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()
]
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://localhost",
    "capacitor://localhost",
    *_extra_origins,
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"^https://([a-z0-9-]+\.)?(cloudfront\.net|awsapprunner\.com)$",
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.middleware("http")
async def add_security_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(self), geolocation=()"
    if request.url.path.startswith(f"{settings.API_V1_PREFIX}/auth"):
        response.headers["Cache-Control"] = "no-store"
    return response

@app.middleware("http")
async def broadcast_workspace_mutations(request, call_next):
    """Tell connected clients about every successful write so they can refetch."""
    response = await call_next(request)
    if (
        request.method not in ("GET", "HEAD", "OPTIONS")
        and response.status_code < 400
        and request.url.path.startswith(settings.API_V1_PREFIX)
    ):
        publish({
            "type": "mutation",
            "method": request.method,
            "path": request.url.path,
        })
    return response

# Health & System check
@app.get("/api/v1/system/health", tags=["System"])
def health_check():
    return {
        "status": "healthy",
        "service": "DAYOS Monolith Backend",
        "version": "1.0.0",
        "environment": settings.ENVIRONMENT
    }


@app.get("/api/v1/mcp/tools", tags=["MCP"])
async def list_mcp_tools():
    try:
        from app.mcp_server import mcp
        if hasattr(mcp, "list_tools"):
            raw = await mcp.list_tools()
            tools = [{"name": t.name, "description": getattr(t, "description", "")} for t in raw]
        else:
            tools = [{"name": t.name, "description": t.description} for t in mcp._tool_manager.list_tools()]
        return {"server": "DAYOS", "transport": "streamable-http", "endpoint": "/mcp", "tools": tools}
    except Exception as exc:
        return {"server": "DAYOS", "transport": "stdio", "endpoint": "/mcp", "tools": [], "detail": str(exc)}


try:
    from app.mcp_server import mcp as _dayos_mcp
    app.mount("/mcp", _dayos_mcp.streamable_http_app())
except Exception:
    pass

# Register API Routers
app.include_router(auth_router, prefix=settings.API_V1_PREFIX)
app.include_router(dashboard_router, prefix=settings.API_V1_PREFIX)
app.include_router(tasks_router, prefix=settings.API_V1_PREFIX)
app.include_router(projects_router, prefix=settings.API_V1_PREFIX)
app.include_router(calendar_router, prefix=settings.API_V1_PREFIX)
app.include_router(finance_router, prefix=settings.API_V1_PREFIX)
app.include_router(ai_router, prefix=settings.API_V1_PREFIX)
app.include_router(automations_router, prefix=settings.API_V1_PREFIX)
app.include_router(integrations_router, prefix=settings.API_V1_PREFIX)
app.include_router(oauth_integrations_router)
app.include_router(sync_router, prefix=settings.API_V1_PREFIX)
app.include_router(contacts_router, prefix=settings.API_V1_PREFIX)
app.include_router(documents_router, prefix=settings.API_V1_PREFIX)
app.include_router(inbox_router, prefix=settings.API_V1_PREFIX)
app.include_router(academic_router, prefix=settings.API_V1_PREFIX)
app.include_router(music_router, prefix=settings.API_V1_PREFIX)
app.include_router(events_router, prefix=settings.API_V1_PREFIX)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
