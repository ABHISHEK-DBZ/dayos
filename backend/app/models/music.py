from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey
from app.database.session import Base
from app.models.identity import generate_uuid, utc_now


class MusicTrack(Base):
    __tablename__ = "music_tracks"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    artist = Column(String(160), nullable=False, default="DAYOS Focus")
    playlist_name = Column(String(120), nullable=False, default="Deep Focus")
    audio_url = Column(String(512), nullable=False)
    source = Column(String(40), nullable=False, default="CUSTOM")  # CUSTOM, WORKSPACE, SPOTIFY
    is_favorite = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)
