"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Bot,
  Calendar,
  Check,
  ChevronDown,
  LogOut,
  Plus,
  Search,
  Settings,
} from "lucide-react";
import { CommandPalette } from "./CommandPalette";
import { useAuth } from "./AuthProvider";
import { API_BASE } from "@/lib/api";
import { useRealtime } from "@/lib/realtime";

interface PendingAction {
  id: string;
  title: string;
  description?: string;
}

function getInitials(name?: string | null): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Topbar() {
  const { user, workspaces, switchWorkspace, createWorkspace, logout } = useAuth();
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isWorkspaceMenuOpen, setIsWorkspaceMenuOpen] = useState(false);
  const [newWsName, setNewWsName] = useState("");
  const [creatingWs, setCreatingWs] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [pendingActions, setPendingActions] = useState<PendingAction[]>([]);

  const loadPending = useCallback(() => {
    fetch(`${API_BASE}/api/v1/ai/actions`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setPendingActions(data.slice(0, 5));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  const liveState = useRealtime(() => {
    loadPending();
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const workspaceName = user?.workspace_name || "Executive Workspace";
  const initials = getInitials(user?.full_name);

  return (
    <>
      <header className="h-16 bg-[#121318] text-white px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30 select-none border-b border-white/10">
        {/* Left: Workspace & Live Status */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/"
            className="md:hidden flex items-center gap-2 font-semibold text-sm tracking-tight text-white shrink-0"
          >
            <span className="w-7 h-7 rounded-[6px] bg-white text-[#121318] flex items-center justify-center font-mono-tabular text-xs font-bold">
              D
            </span>
            <span>DAYOS</span>
          </Link>

          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setIsWorkspaceMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/10 text-xs text-slate-200 border border-white/10 transition-colors"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  liveState === "live"
                    ? "bg-emerald-400"
                    : liveState === "connecting"
                    ? "bg-amber-400"
                    : "bg-slate-500"
                }`}
              />
              <span className="font-medium max-w-[180px] truncate">
                {workspaceName}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isWorkspaceMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsWorkspaceMenuOpen(false)}
                />
                <div className="absolute left-0 mt-2 w-72 rounded-2xl bg-[#1E2028] border border-white/10 p-2.5 shadow-xl z-50 text-xs space-y-2">
                  <div className="px-2 py-1 text-[11px] text-slate-400 font-medium">
                    Your workspaces
                  </div>

                  <div className="space-y-1 max-h-44 overflow-y-auto">
                    {workspaces.map((ws) => (
                      <button
                        key={ws.id}
                        type="button"
                        onClick={() => {
                          if (!ws.is_active) switchWorkspace(ws.id);
                          setIsWorkspaceMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-colors ${
                          ws.is_active
                            ? "bg-white/15 text-white"
                            : "text-slate-300 hover:bg-white/5"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-medium truncate">{ws.name}</div>
                          <div className="text-[10px] text-slate-400">{ws.role}</div>
                        </div>
                        {ws.is_active && (
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>

                  {user && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (newWsName.trim().length < 2) return;
                        setCreatingWs(true);
                        try {
                          await createWorkspace(newWsName.trim());
                          setNewWsName("");
                          setIsWorkspaceMenuOpen(false);
                        } finally {
                          setCreatingWs(false);
                        }
                      }}
                      className="pt-2 border-t border-white/10 flex items-center gap-1.5"
                    >
                      <input
                        type="text"
                        value={newWsName}
                        onChange={(e) => setNewWsName(e.target.value)}
                        placeholder="New workspace name..."
                        minLength={2}
                        className="flex-1 h-8 px-2.5 rounded-lg bg-white/[0.06] border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                      />
                      <button
                        type="submit"
                        disabled={creatingWs || newWsName.trim().length < 2}
                        aria-label="Create workspace"
                        className="h-8 px-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0C10] font-semibold flex items-center gap-1 disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </form>
                  )}
                </div>
              </>
            )}
          </div>

          <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.05] text-[11px] font-mono-tabular text-slate-300">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                liveState === "live"
                  ? "bg-emerald-400"
                  : liveState === "connecting"
                  ? "bg-amber-400"
                  : "bg-red-400"
              }`}
            />
            <span>
              {liveState === "live"
                ? "Realtime"
                : liveState === "connecting"
                ? "Syncing"
                : "Offline"}
            </span>
          </span>
        </div>

        {/* Center: Command Palette Trigger */}
        <div className="flex-1 max-w-md mx-4 hidden md:block">
          <button
            type="button"
            onClick={() => setIsPaletteOpen(true)}
            className="w-full flex items-center justify-between px-4 py-2 rounded-full bg-white/[0.06] hover:bg-white/10 text-xs text-slate-400 hover:text-slate-200 border border-white/10 transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Search className="w-3.5 h-3.5" />
              <span>Search workspace, tasks, or prompt AI</span>
            </span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-slate-300 font-mono-tabular">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Right: Shortcuts, Notifications & Account */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <Link
            href="/dashboard/calendar"
            className="hidden sm:inline-flex p-2 rounded-full bg-white/[0.06] hover:bg-white/12 text-slate-300 hover:text-white transition-colors"
            title="Open Calendar"
            aria-label="Open Calendar"
          >
            <Calendar className="w-4 h-4" strokeWidth={1.75} />
          </Link>

          <Link
            href="/dashboard/ai-executive"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white border border-white/10 text-xs font-medium transition-colors"
            title="AI Executive"
          >
            <Bot className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.75} />
            <span className="hidden lg:inline">AI Executive</span>
          </Link>

          {/* Notifications Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsNotifOpen((prev) => !prev)}
              aria-label="Notifications"
              className="relative p-2 rounded-full bg-white/[0.06] hover:bg-white/12 text-slate-300 hover:text-white transition-colors"
            >
              <Bell className="w-4 h-4" strokeWidth={1.75} />
              {pendingActions.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400" />
              )}
            </button>

            {isNotifOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsNotifOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#1E2028] border border-white/10 p-3 shadow-xl z-50 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <span className="font-semibold text-white">
                      Activity &amp; AI Queue
                    </span>
                    <span className="font-mono-tabular text-[11px] text-emerald-400">
                      {pendingActions.length} items
                    </span>
                  </div>

                  {pendingActions.length === 0 ? (
                    <p className="py-4 text-center text-slate-400">
                      No pending approvals right now.
                    </p>
                  ) : (
                    <ul className="divide-y divide-white/10 my-1">
                      {pendingActions.map((act) => (
                        <li key={act.id} className="py-2">
                          <Link
                            href="/dashboard/ai-executive"
                            onClick={() => setIsNotifOpen(false)}
                            className="block hover:text-emerald-300 transition-colors"
                          >
                            <p className="font-medium text-white truncate">
                              {act.title}
                            </p>
                            {act.description && (
                              <p className="text-[11px] text-slate-400 truncate">
                                {act.description}
                              </p>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Account Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsAccountOpen((prev) => !prev)}
              className="flex items-center gap-2 sm:pl-2.5 sm:border-l border-white/10"
              aria-label="Account menu"
            >
              <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center font-mono-tabular text-xs font-semibold text-white">
                {initials}
              </span>
              <span className="hidden xl:flex flex-col text-left">
                <span className="text-xs font-medium text-white leading-tight">
                  {user?.full_name || "Demo User"}
                </span>
                <span className="text-[10px] text-slate-400 leading-tight">
                  {user?.email || "Sign in"}
                </span>
              </span>
            </button>

            {isAccountOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsAccountOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#1E2028] border border-white/10 p-2 shadow-xl z-50 text-xs space-y-1">
                  {user && (
                    <>
                      <div className="px-2.5 py-2 border-b border-white/10 mb-1">
                        <p className="font-semibold text-white truncate">
                          {user.full_name}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {user.email}
                        </p>
                      </div>
                      <Link
                        href="/dashboard/settings"
                        onClick={() => setIsAccountOpen(false)}
                        className="flex items-center gap-2 px-2.5 py-2 rounded-xl text-slate-200 hover:bg-white/10"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>Account &amp; Settings</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAccountOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-red-300 hover:bg-red-500/15 text-left"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign out</span>
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
      />
    </>
  );
}
