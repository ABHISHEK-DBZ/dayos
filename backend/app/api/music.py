from typing import Optional
import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel as PydanticBaseModel
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user_and_workspace
from app.core.integration_security import decrypt_secret, redact_secrets
from app.database.session import get_db
from app.models.integration import Integration, IntegrationCredential
from app.models.music import MusicTrack
from app.services.integrations_service import refresh_provider_token

router = APIRouter(prefix="/music", tags=["Music & Spotify"])


class MusicTrackCreate(PydanticBaseModel):
    title: str
    artist: str = "DAYOS Focus"
    playlist_name: str = "Deep Focus"
    audio_url: str = "/audio/Pentatonic-Waves.mp3"
    is_favorite: bool = False


class SpotifyControlRequest(PydanticBaseModel):
    action: str  # play, pause, next, previous
    uri: Optional[str] = None


async def _get_spotify_token(workspace_id: str, db: Session) -> Optional[str]:
    integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace_id, Integration.provider == "spotify")
        .first()
    )
    if not integ or integ.status != "CONNECTED":
        return None
    cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == integ.id).first()
    if not cred or not cred.encrypted_access_token:
        return None
    return decrypt_secret(cred.encrypted_access_token)


@router.get("/state")
async def get_music_state(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    tracks = (
        db.query(MusicTrack)
        .filter(MusicTrack.workspace_id == workspace.id)
        .order_by(MusicTrack.created_at.asc())
        .all()
    )
    if not tracks:
        default_track = MusicTrack(
            workspace_id=workspace.id,
            title="Pentatonic Waves",
            artist="DAYOS Ambient",
            playlist_name="Deep Focus",
            audio_url="/audio/Pentatonic-Waves.mp3",
            source="WORKSPACE",
            is_favorite=True,
        )
        db.add(default_track)
        db.commit()
        db.refresh(default_track)
        tracks = [default_track]

    spotify_integ = (
        db.query(Integration)
        .filter(Integration.workspace_id == workspace.id, Integration.provider == "spotify")
        .first()
    )
    spotify_info = {
        "status": spotify_integ.status if spotify_integ else "DISCONNECTED",
        "connected_account": spotify_integ.connected_account if spotify_integ else None,
        "playback": None,
        "playlists": [],
        "saved_tracks": [],
    }

    tok = await _get_spotify_token(workspace.id, db)
    if tok:
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                hdr = {"Authorization": f"Bearer {tok}"}
                pb = await client.get("https://api.spotify.com/v1/me/player", headers=hdr)
                if pb.status_code == 401 and spotify_integ:
                    cred = db.query(IntegrationCredential).filter(IntegrationCredential.integration_id == spotify_integ.id).first()
                    if await refresh_provider_token(spotify_integ, cred, db):
                        tok = decrypt_secret(cred.encrypted_access_token)
                        hdr = {"Authorization": f"Bearer {tok}"}
                        pb = await client.get("https://api.spotify.com/v1/me/player", headers=hdr)
                if pb.status_code == 200:
                    pdata = pb.json()
                    item = pdata.get("item") or {}
                    spotify_info["playback"] = {
                        "is_playing": pdata.get("is_playing", False),
                        "title": item.get("name"),
                        "artist": ", ".join(a.get("name", "") for a in item.get("artists", [])),
                        "album_art": ((item.get("album") or {}).get("images") or [{}])[0].get("url"),
                        "device": (pdata.get("device") or {}).get("name"),
                    }

                pl = await client.get("https://api.spotify.com/v1/me/playlists?limit=12", headers=hdr)
                if pl.status_code == 200:
                    spotify_info["playlists"] = [
                        {
                            "id": p.get("id"),
                            "name": p.get("name"),
                            "uri": p.get("uri"),
                            "tracks_total": (p.get("tracks") or {}).get("total", 0),
                            "image": (p.get("images") or [{}])[0].get("url"),
                        }
                        for p in pl.json().get("items", [])
                    ]

                st = await client.get("https://api.spotify.com/v1/me/tracks?limit=12", headers=hdr)
                if st.status_code == 200:
                    spotify_info["saved_tracks"] = [
                        {
                            "id": (t.get("track") or {}).get("id"),
                            "title": (t.get("track") or {}).get("name"),
                            "artist": ", ".join(a.get("name", "") for a in (t.get("track") or {}).get("artists", [])),
                            "uri": (t.get("track") or {}).get("uri"),
                        }
                        for t in st.json().get("items", [])
                        if t.get("track")
                    ]
        except Exception as exc:
            spotify_info["error"] = redact_secrets(str(exc))

    return {
        "tracks": [
            {
                "id": t.id,
                "title": t.title,
                "artist": t.artist,
                "playlist_name": t.playlist_name,
                "audio_url": t.audio_url,
                "source": t.source,
                "is_favorite": t.is_favorite,
            }
            for t in tracks
        ],
        "spotify": spotify_info,
    }


@router.post("/tracks")
def create_music_track(
    req: MusicTrackCreate,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    track = MusicTrack(
        workspace_id=workspace.id,
        title=req.title.strip()[:200],
        artist=req.artist.strip()[:160] or "DAYOS Focus",
        playlist_name=req.playlist_name.strip()[:120] or "Deep Focus",
        audio_url=req.audio_url.strip()[:512] or "/audio/Pentatonic-Waves.mp3",
        source="CUSTOM",
        is_favorite=req.is_favorite,
    )
    db.add(track)
    db.commit()
    db.refresh(track)
    return {
        "id": track.id,
        "title": track.title,
        "artist": track.artist,
        "playlist_name": track.playlist_name,
        "audio_url": track.audio_url,
        "source": track.source,
        "is_favorite": track.is_favorite,
    }


@router.patch("/tracks/{id}/favorite")
def toggle_favorite_track(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    track = db.query(MusicTrack).filter(MusicTrack.id == id, MusicTrack.workspace_id == workspace.id).first()
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    track.is_favorite = not track.is_favorite
    db.commit()
    return {"id": track.id, "is_favorite": track.is_favorite}


@router.delete("/tracks/{id}")
def delete_music_track(
    id: str,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    track = db.query(MusicTrack).filter(MusicTrack.id == id, MusicTrack.workspace_id == workspace.id).first()
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    db.delete(track)
    db.commit()
    return {"deleted": True, "id": id}


@router.post("/spotify/control")
async def control_spotify_playback(
    req: SpotifyControlRequest,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db),
):
    _, workspace = current
    tok = await _get_spotify_token(workspace.id, db)
    if not tok:
        raise HTTPException(status_code=400, detail="Spotify is not connected.")

    hdr = {"Authorization": f"Bearer {tok}"}
    async with httpx.AsyncClient(timeout=8.0) as client:
        if req.action == "play":
            body = {"context_uri": req.uri} if req.uri and ":playlist:" in req.uri else ({"uris": [req.uri]} if req.uri else None)
            r = await client.put("https://api.spotify.com/v1/me/player/play", headers=hdr, json=body)
        elif req.action == "pause":
            r = await client.put("https://api.spotify.com/v1/me/player/pause", headers=hdr)
        elif req.action == "next":
            r = await client.post("https://api.spotify.com/v1/me/player/next", headers=hdr)
        elif req.action == "previous":
            r = await client.post("https://api.spotify.com/v1/me/player/previous", headers=hdr)
        else:
            raise HTTPException(status_code=400, detail="Unsupported playback action")

        if r.status_code == 404:
            raise HTTPException(status_code=400, detail="No active Spotify device found. Open Spotify on your phone or desktop first.")
        if r.status_code >= 400:
            raise HTTPException(status_code=502, detail=redact_secrets(f"Spotify error ({r.status_code}): {r.text}"))

    return {"ok": True, "action": req.action}
