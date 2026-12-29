from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Boolean, JSON
from app.database.session import Base
from app.models.identity import generate_uuid, utc_now

# Canonical 8 integration states
INTEGRATION_STATES = (
    "NOT_CONFIGURED",
    "DISCONNECTED",
    "AUTH_PENDING",
    "CONNECTED",
    "SYNCING",
    "ERROR",
    "TOKEN_EXPIRED",
    "RECONNECT_REQUIRED",
)


class Integration(Base):
    __tablename__ = "integrations"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    provider: str = Column(String(50), nullable=False)
    status: str = Column(String(50), nullable=False, default="DISCONNECTED")
    scopes: list = Column(JSON, default=list)
    connected_account = Column(String(255), nullable=True)
    last_error = Column(Text, nullable=True)
    health_status = Column(String(50), nullable=True, default="UNKNOWN")
    last_health_check_at = Column(DateTime(timezone=True), nullable=True)
    token_expires_at = Column(DateTime(timezone=True), nullable=True)
    config_json = Column(JSON, default=dict)
    last_synced_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class IntegrationCredential(Base):
    __tablename__ = "integration_credentials"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    integration_id = Column(String(36), ForeignKey("integrations.id"), nullable=False, index=True)
    encrypted_access_token = Column(Text, nullable=True)
    encrypted_refresh_token = Column(Text, nullable=True)
    token_expires_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)


class OAuthState(Base):
    __tablename__ = "oauth_states"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    state = Column(String(128), nullable=False, unique=True, index=True)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    provider = Column(String(50), nullable=False)
    code_verifier = Column(String(128), nullable=True)
    redirect_uri = Column(String(512), nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)


class MCPServerRegistration(Base):
    __tablename__ = "mcp_server_registrations"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    name = Column(String(120), nullable=False)
    endpoint_url = Column(String(512), nullable=False)
    transport = Column(String(40), nullable=False, default="streamable-http")
    status = Column(String(40), nullable=False, default="DISCONNECTED")
    tools_json = Column(JSON, default=list)
    allowed_tools_json = Column(JSON, default=list)
    encrypted_auth_header = Column(Text, nullable=True)
    last_error = Column(Text, nullable=True)
    last_health_check_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class IntegrationAuditLog(Base):
    __tablename__ = "integration_audit_logs"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    provider = Column(String(50), nullable=False)
    action = Column(String(80), nullable=False)
    status = Column(String(40), nullable=False)
    detail = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)
