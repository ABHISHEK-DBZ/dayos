"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Disc3,
  ExternalLink,
  Heart,
  ListMusic,
  Pause,
  Play,
  Plus,
  Repeat,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
} from "lucide-react";
import { fetchFromApi } from "@/lib/api";
import { SlideStepModal } from "@/components/SlideStepModal";

interface TrackItem {
  id: string;
  title: string;
  artist: string;
  playlist_name: string;
  audio_url: string;
  source: string;
  is_favorite: boolean;
}

interface SpotifyState {
  status: string;
  connected_account?: string | null;
  playback?: {
    is_playing: boolean;
    title?: string;
    artist?: string;
    album_art?: string;
    device?: string;
  } | null;
  playlists: Array<{
    id: string;
    name: string;
    uri: string;
    tracks_total: number;
    image?: string;
  }>;
  saved_tracks: Array<{
    id: string;
    title: string;
    artist: string;
    uri: string;
  }>;
  error?: string;
}

function formatSec(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function MusicPage() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [tracks, setTracks] = useState<TrackItem[]>([]);
  const [spotify, setSpotify] = useState<SpotifyState>({
    status: "DISCONNECTED",
    playlists: [],
    saved_tracks: [],
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("ALL");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [volume, setVolume] = useState(0.75);
  const [progress, setProgress] = useState({ current: 0, duration: 0 });
  const [showAdd, setShowAdd] = useState(false);
  const [msg, setMsg] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    fetchFromApi<{ tracks: TrackItem[]; spotify: SpotifyState }>("/api/v1/music/state")
      .then((data) => {
        setTracks(Array.isArray(data.tracks) ? data.tracks : []);
        if (data.spotify) setSpotify(data.spotify);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const playlists = useMemo(
    () => Array.from(new Set(tracks.map((t) => t.playlist_name).filter(Boolean))),
    [tracks]
  );

  const visibleTracks = useMemo(() => {
    if (activeTab === "ALL") return tracks;
    if (activeTab === "FAVORITES") return tracks.filter((t) => t.is_favorite);
    return tracks.filter((t) => t.playlist_name === activeTab);
  }, [tracks, activeTab]);

  const currentTrack = visibleTracks[currentIdx] || tracks[currentIdx] || tracks[0] || null;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrack?.id]);

  const playTrackAt = (idx: number) => {
    setCurrentIdx(idx);
    setIsPlaying(true);
  };

  const nextTrack = () => {
    const list = visibleTracks.length ? visibleTracks : tracks;
    if (!list.length) return;
    setCurrentIdx((i) => (i + 1) % list.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    const list = visibleTracks.length ? visibleTracks : tracks;
    if (!list.length) return;
    setCurrentIdx((i) => (i - 1 + list.length) % list.length);
    setIsPlaying(true);
  };

  const toggleFavorite = async (track: TrackItem) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === track.id ? { ...t, is_favorite: !t.is_favorite } : t))
    );
    await fetchFromApi(`/api/v1/music/tracks/${track.id}/favorite`, { method: "PATCH" }).catch(() => {});
  };

  const deleteTrack = async (id: string) => {
    setTracks((prev) => prev.filter((t) => t.id !== id));
    await fetchFromApi(`/api/v1/music/tracks/${id}`, { method: "DELETE" }).catch(() => {});
    load();
  };

  const connectSpotify = async () => {
    setMsg("");
    try {
      const res = await fetchFromApi<{ authorization_url: string }>("/api/integrations/spotify/connect");
      window.location.href = res.authorization_url;
    } catch (err: any) {
      setMsg(err?.message || "Could not start Spotify OAuth.");
    }
  };

  const spotifyControl = async (action: "play" | "pause" | "next" | "previous", uri?: string) => {
    setMsg("");
    try {
      await fetchFromApi("/api/v1/music/spotify/control", {
        method: "POST",
        body: JSON.stringify({ action, uri }),
      });
      load();
    } catch (err: any) {
      setMsg(err?.message || "Spotify playback command failed.");
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      <SlideStepModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add Track or Playlist"
        subtitle="Focus Music"
        submitLabel="Add to Library"
        steps={[
          { key: "title", label: "Track Title", placeholder: "e.g. Lo-Fi Deep Coding Waves", required: true },
          { key: "artist", label: "Artist / Source", defaultValue: "DAYOS Focus", placeholder: "Artist name" },
          { key: "playlist_name", label: "Playlist Name", defaultValue: "Deep Focus", placeholder: "e.g. Deep Focus, Chill, Late Night" },
          { key: "audio_url", label: "Audio URL (leave default for Pentatonic Waves)", defaultValue: "/audio/Pentatonic-Waves.mp3", placeholder: "https://...mp3 or /audio/Pentatonic-Waves.mp3" },
        ]}
        onSubmit={async (v) => {
          await fetchFromApi("/api/v1/music/tracks", {
            method: "POST",
            body: JSON.stringify({
              title: v.title,
              artist: v.artist || "DAYOS Focus",
              playlist_name: v.playlist_name || "Deep Focus",
              audio_url: v.audio_url || "/audio/Pentatonic-Waves.mp3",
              is_favorite: false,
            }),
          });
          load();
        }}
      />

      <audio
        ref={audioRef}
        src={currentTrack?.audio_url || "/audio/Pentatonic-Waves.mp3"}
        loop={loop}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          setProgress({ current: el.currentTime, duration: el.duration || 0 });
        }}
        onEnded={() => {
          if (!loop) nextTrack();
        }}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Focus Audio & Spotify Connect
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            Music Player
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Playlists, favorites, ambient focus tracks, and Spotify OAuth playback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={connectSpotify}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#1DB954] text-black hover:opacity-90 text-xs font-bold shadow-sm transition-opacity"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>
              {spotify.status === "CONNECTED"
                ? `Spotify • ${spotify.connected_account || "Connected"}`
                : "Connect Spotify"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-charcoal-900 text-white hover:bg-charcoal-800 text-xs font-bold shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Track / Playlist</span>
          </button>
        </div>
      </div>

      {msg && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 px-4 py-2.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
          {msg}
        </div>
      )}

      {/* Now Playing Card */}
      <div className="liquid-card rounded-3xl bg-[#11131a] text-white p-6 sm:p-8 border border-white/10 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center ${isPlaying ? "animate-spin" : ""}`} style={{ animationDuration: "6s" }}>
              <Disc3 className="w-7 h-7 text-emerald-400" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                {currentTrack?.playlist_name || "Deep Focus"}
              </div>
              <h2 className="text-xl font-extrabold mt-0.5">
                {currentTrack?.title || "Pentatonic Waves"}
              </h2>
              <p className="text-xs text-slate-400">{currentTrack?.artist || "DAYOS Ambient"}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLoop((l) => !l)}
              aria-label="Toggle loop"
              className={`p-2 rounded-full border transition-colors ${
                loop ? "border-emerald-400/50 text-emerald-400 bg-emerald-500/10" : "border-white/10 text-slate-400"
              }`}
            >
              <Repeat className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={prevTrack}
              aria-label="Previous track"
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="w-12 h-12 rounded-full bg-white text-black hover:scale-105 transition-transform flex items-center justify-center shadow-lg"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={nextTrack}
              aria-label="Next track"
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrub + Volume */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1 flex items-center gap-3 text-[11px] font-mono text-slate-400">
            <span>{formatSec(progress.current)}</span>
            <input
              type="range"
              min={0}
              max={progress.duration || 100}
              value={progress.current}
              onChange={(e) => {
                const t = Number(e.target.value);
                if (audioRef.current) audioRef.current.currentTime = t;
                setProgress((p) => ({ ...p, current: t }));
              }}
              className="flex-1 accent-emerald-400 cursor-pointer"
            />
            <span>{formatSec(progress.duration)}</span>
          </div>

          <div className="flex items-center gap-2 w-36">
            <Volume2 className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Playlist & Favorites Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {["ALL", "FAVORITES", ...playlists].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setActiveTab(tab);
              setCurrentIdx(0);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
              activeTab === tab
                ? "bg-charcoal-900 text-white"
                : "bg-white dark:bg-charcoal-800 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
            }`}
          >
            {tab === "ALL" ? "All Tracks" : tab === "FAVORITES" ? "Favorites" : tab}
          </button>
        ))}
      </div>

      {/* Tracks List */}
      <div className="rounded-3xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 divide-y divide-slate-100 dark:divide-white/5 overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-slate-400">Loading music library...</div>
        ) : visibleTracks.length === 0 ? (
          <div className="p-6 text-sm text-slate-400">No tracks in this view yet.</div>
        ) : (
          visibleTracks.map((track, idx) => {
            const active = currentTrack?.id === track.id;
            return (
              <div
                key={track.id}
                className={`flex items-center justify-between gap-3 px-5 py-3.5 transition-colors ${
                  active ? "bg-emerald-50/70 dark:bg-emerald-950/20" : "hover:bg-slate-50 dark:hover:bg-white/[0.02]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => playTrackAt(idx)}
                  className="flex items-center gap-3 text-left min-w-0 flex-1"
                >
                  <span className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/10 flex items-center justify-center shrink-0">
                    {active && isPlaying ? (
                      <Pause className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Play className="w-3.5 h-3.5 text-[var(--text-primary)]" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[var(--text-primary)] truncate">
                      {track.title}
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      {track.artist} • {track.playlist_name}
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleFavorite(track)}
                    aria-label="Toggle favorite"
                    className={`p-1.5 rounded-lg transition-colors ${
                      track.is_favorite ? "text-rose-500" : "text-slate-400 hover:text-rose-500"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${track.is_favorite ? "fill-current" : ""}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTrack(track.id)}
                    aria-label="Delete track"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Spotify Playlists & Saved Tracks */}
      <div className="rounded-3xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ListMusic className="w-5 h-5 text-[#1DB954]" />
            <div>
              <h2 className="text-base font-extrabold text-[var(--text-primary)]">
                Spotify Library & Playback
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Status: {spotify.status}
                {spotify.playback?.title ? ` · Playing: ${spotify.playback.title}` : ""}
              </p>
            </div>
          </div>

          {spotify.status === "CONNECTED" && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => spotifyControl("previous")}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-bold"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={() => spotifyControl(spotify.playback?.is_playing ? "pause" : "play")}
                className="px-3 py-1.5 rounded-xl bg-[#1DB954] text-black text-xs font-bold"
              >
                {spotify.playback?.is_playing ? "Pause Spotify" : "Play Spotify"}
              </button>
              <button
                type="button"
                onClick={() => spotifyControl("next")}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-bold"
              >
                Next
              </button>
            </div>
          )}
        </div>

        {spotify.status !== "CONNECTED" ? (
          <p className="text-xs text-slate-400">
            Click <strong>Connect Spotify</strong> above to authorize Spotify OAuth and load your playlists and liked tracks.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {spotify.playlists.map((pl) => (
              <button
                key={pl.id}
                type="button"
                onClick={() => spotifyControl("play", pl.uri)}
                className="p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 text-left hover:border-[#1DB954] transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-bold text-xs text-[var(--text-primary)] truncate">{pl.name}</div>
                  <div className="text-[11px] text-slate-400">{pl.tracks_total} tracks</div>
                </div>
                <Play className="w-3.5 h-3.5 text-[#1DB954] shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
