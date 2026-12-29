"use client";

import { useEffect, useState } from "react";
import { Shield, Moon, Sun, Check, KeyRound, LogOut, User } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { useAuth } from "@/components/AuthProvider";
import { API_BASE } from "@/lib/api";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user, refreshUser, logout } = useAuth();

  const [fullName, setFullName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  const [apiUrl, setApiUrl] = useState(API_BASE);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
      setWorkspaceName(user.workspace_name || "");
    }
  }, [user]);

  const initials = (user?.full_name || "DayOS")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/me`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          workspace_name: workspaceName.trim(),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Unable to save profile");
      }
      await refreshUser();
      setProfileMsg("Profile and workspace updated.");
    } catch (err) {
      setProfileMsg(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    setSavingPw(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          Array.isArray(data.detail)
            ? data.detail[0]?.msg || "Invalid password"
            : data.detail || "Unable to update password"
        );
      }
      setCurrentPassword("");
      setNewPassword("");
      setPwMsg({ ok: true, text: "Password updated securely." });
    } catch (err) {
      setPwMsg({
        ok: false,
        text: err instanceof Error ? err.message : "Password update failed",
      });
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-16">
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Preferences &amp; Governance
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
          Settings &amp; Security
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">
          Appearance, workspace profile, password security, and API connection.
        </p>
      </div>

      <div className="space-y-6">
        {/* Profile & Workspace Form */}
        <form
          onSubmit={handleSaveProfile}
          className="liquid-card bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-5"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-charcoal-900 text-white flex items-center justify-center font-black text-xl shadow-xs">
              {initials}
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                <User className="w-4 h-4 text-slate-400" />
                <span>{user?.full_name || "Loading..."}</span>
              </h2>
              <p className="text-xs text-slate-400">
                {user?.email || "Authenticated session"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="settings-fullname"
                className="block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Full name
              </label>
              <input
                id="settings-fullname"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-charcoal-900 border border-slate-200 dark:border-white/10 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="settings-ws"
                className="block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Active workspace name
              </label>
              <input
                id="settings-ws"
                type="text"
                required
                minLength={2}
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-charcoal-900 border border-slate-200 dark:border-white/10 text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            {profileMsg ? (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {profileMsg}
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-2xl bg-charcoal-900 text-white hover:bg-charcoal-800 text-xs font-bold btn-press disabled:opacity-50"
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>

        {/* Password Security */}
        <form
          onSubmit={handleChangePassword}
          className="liquid-card bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-base text-[var(--text-primary)]">
              Change Password
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="password"
              required
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-charcoal-900 border border-slate-200 dark:border-white/10 text-xs text-[var(--text-primary)]"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New password (8+ chars, letter & number)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-charcoal-900 border border-slate-200 dark:border-white/10 text-xs text-[var(--text-primary)]"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            {pwMsg ? (
              <span
                className={`text-xs font-medium ${
                  pwMsg.ok
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {pwMsg.text}
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={savingPw}
              className="px-5 py-2.5 rounded-2xl bg-charcoal-900 text-white hover:bg-charcoal-800 text-xs font-bold btn-press disabled:opacity-50"
            >
              {savingPw ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>

        {/* Appearance & Theme Selector */}
        <div className="liquid-card bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-[var(--text-primary)]">
            Interface Theme
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all btn-press ${
                theme === "light"
                  ? "bg-[#EBF5FE] border-sky-400 text-sky-950 font-bold shadow-xs"
                  : "bg-slate-50 dark:bg-charcoal-700 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sun className="w-4 h-4 text-amber-500" />
                <span className="text-xs">Light (Soft Pastel)</span>
              </div>
              {theme === "light" && <Check className="w-4 h-4 text-sky-600" />}
            </button>

            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all btn-press ${
                theme === "dark"
                  ? "bg-charcoal-900 border-white/20 text-white font-bold shadow-xs"
                  : "bg-slate-50 dark:bg-charcoal-700 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Moon className="w-4 h-4 text-purple-400" />
                <span className="text-xs">Dark Charcoal</span>
              </div>
              {theme === "dark" && <Check className="w-4 h-4 text-white" />}
            </button>
          </div>
        </div>

        {/* Backend Connection */}
        <div className="liquid-card bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-[var(--text-primary)]">
            Backend API URL
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Configure the FastAPI server URL for desktop or Android LAN sync.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 max-w-xl">
            <input
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              placeholder="http://localhost:8000"
              className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-charcoal-900 border border-slate-200 dark:border-white/10 text-xs text-[var(--text-primary)]"
            />
            <button
              type="button"
              onClick={() => {
                const next = apiUrl.trim().replace(/\/+$/, "");
                if (!/^https?:\/\/.+/.test(next)) {
                  alert("Enter a full URL starting with http:// or https://");
                  return;
                }
                window.localStorage.setItem("dayos_api_base", next);
                window.location.reload();
              }}
              className="px-4 py-2.5 rounded-2xl bg-charcoal-900 text-white hover:bg-charcoal-800 text-xs font-bold btn-press"
            >
              Save &amp; Reload
            </button>
          </div>
        </div>

        {/* AI Safety & Session Controls */}
        <div className="liquid-card bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-base text-[var(--text-primary)]">
                Session &amp; Human-in-the-Loop Governance
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                PBKDF2-SHA256 + JWT active. External AI actions require 1-click approval.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-red-500/10 text-red-600 dark:text-red-300 hover:bg-red-500/20 text-xs font-bold btn-press shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
