"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchFromApi } from "@/lib/api";
import Link from "next/link";
import { Mail, Sparkles, Send, Search, Inbox as InboxIcon, RefreshCw, MessageSquare } from "lucide-react";

interface Email {
  id: string;
  sender: string;
  sender_email: string;
  subject: string;
  preview: string;
  body?: string | null;
  tag: string;
  is_read: boolean;
  reply_body?: string | null;
  replied_at?: string | null;
  received_at: string;
}

const tagStyle = (tag: string) =>
  tag === "HACKATHON"
    ? "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-300 dark:border-orange-900/40"
    : tag === "COLLEGE"
    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-900/40"
    : tag === "STARTUP"
    ? "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-300 dark:border-purple-900/40"
    : "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/30 dark:text-sky-300 dark:border-sky-900/40";

export default function InboxPage() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [sending, setSending] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");
  const [syncing, setSyncing] = useState<"" | "whatsapp" | "gmail" | "discord" | "slack">("");

  const load = () => {
    setLoading(true);
    fetchFromApi<Email[]>("/api/v1/inbox")
      .then((data) => {
        const items: Email[] = Array.isArray(data) ? data : [];
        setEmails(items);
        setSelectedId((prev) => prev ?? items[0]?.id ?? null);
      })
      .catch(() => setEmails([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const syncChannel = async (channel: "whatsapp" | "gmail" | "discord" | "slack") => {
    setSyncing(channel);
    setSyncMsg("");
    try {
      if (channel === "whatsapp") {
        // Try local OpenWA gateway (http://localhost:2785) directly from browser first
        try {
          let waResp = await fetch("http://localhost:2785/api/chats", { signal: AbortSignal.timeout(2500) });
          if (!waResp.ok) {
            waResp = await fetch("http://localhost:2785/api/messages", { signal: AbortSignal.timeout(2500) });
          }
          if (waResp.ok) {
            const raw = await waResp.json();
            const arr = Array.isArray(raw) ? raw : raw?.data || raw?.chats || [];
            const items = arr.slice(0, 25).map((item: any) => {
              const sender = String(item.name || item.pushname || item.from || "WhatsApp Contact");
              const senderEmail = String(item.id || item.from || "whatsapp@openwa.local");
              const bodyText = String(
                (typeof item.lastMessage === "object" ? item.lastMessage?.body : "") ||
                  item.body ||
                  item.message ||
                  "WhatsApp message"
              );
              return {
                sender,
                sender_email: senderEmail,
                subject: `WhatsApp • ${sender.slice(0, 50)}`,
                preview: bodyText.slice(0, 180),
                body: bodyText,
                tag: "WhatsApp",
              };
            });
            const imp = await fetchFromApi<any>("/api/v1/inbox/import", {
              method: "POST",
              body: JSON.stringify({ items }),
            });
            setSyncMsg(`Synced ${imp.synced ?? 0} messages from local OpenWA (localhost:2785).`);
            load();
            return;
          }
        } catch {
          // Local OpenWA not reachable from browser; fall back to backend sync
        }
      }
      const endpoint =
        channel === "whatsapp"
          ? "/api/v1/inbox/sync-whatsapp"
          : channel === "discord"
          ? "/api/v1/inbox/sync-discord"
          : channel === "slack"
          ? "/api/v1/inbox/sync-slack"
          : "/api/v1/inbox/sync-gmail";
      const res = await fetchFromApi<any>(endpoint, { method: "POST" });
      setSyncMsg(
        res.message ||
          `Synced ${res.synced ?? 0} ${
            channel === "whatsapp"
              ? "WhatsApp (OpenWA)"
              : channel === "discord"
              ? "Discord group"
              : channel === "slack"
              ? "Slack"
              : "Gmail"
          } messages.`
      );
      load();
    } catch (err: any) {
      setSyncMsg(
        err?.message ||
          `Connect ${
            channel === "whatsapp"
              ? "WhatsApp (OpenWA)"
              : channel === "discord"
              ? "Discord"
              : channel === "slack"
              ? "Slack"
              : "Gmail"
          } in Integrations first.`
      );
    } finally {
      setSyncing("");
    }
  };

  const selected = useMemo(
    () => emails.find((e) => e.id === selectedId) ?? null,
    [emails, selectedId]
  );

  useEffect(() => {
    setReply(selected?.reply_body ?? "");
  }, [selected?.id]);

  const open = async (email: Email) => {
    setSelectedId(email.id);
    if (!email.is_read) {
      await fetchFromApi(`/api/v1/inbox/${email.id}/read`, { method: "PATCH" }).catch(() => {});
      setEmails((prev) =>
        prev.map((e) => (e.id === email.id ? { ...e, is_read: true } : e))
      );
    }
  };

  const draft = async () => {
    if (!selected) return;
    setDrafting(true);
    try {
      const data = await fetchFromApi<any>("/api/v1/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message: `Draft a concise professional reply to this message from ${selected.sender} with subject "${selected.subject}". Body: ${selected.body || selected.preview}`,
        }),
      });
      if (data.reply) setReply(data.reply);
    } catch {
      setSyncMsg("Could not draft a reply.");
    } finally {
      setDrafting(false);
    }
  };

  const send = async () => {
    if (!selected || !reply.trim()) return;
    setSending(true);
    try {
      const updated = await fetchFromApi<Email>(`/api/v1/inbox/${selected.id}/reply`, {
        method: "POST",
        body: JSON.stringify({ body: reply }),
      });
      setEmails((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    } catch {
      setSyncMsg("Could not send reply.");
    } finally {
      setSending(false);
    }
  };

  const filtered = emails.filter((e) => {
    const matchFilter =
      filter === "ALL" ||
      (filter === "UNREAD" && !e.is_read) ||
      e.tag === filter;
    const matchSearch =
      e.sender.toLowerCase().includes(search.toLowerCase()) ||
      e.subject.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const unread = emails.filter((e) => !e.is_read).length;

  const groupedThreads = useMemo(() => {
    const seen = new Set<string>();
    const out: Array<Email & { threadCount: number }> = [];
    for (const item of filtered) {
      if (item.tag === "Discord" || item.tag === "WhatsApp" || item.tag === "Slack") {
        const key = `${item.tag}:${item.sender_email}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const count = filtered.filter((m) => m.tag === item.tag && m.sender_email === item.sender_email).length;
        out.push({ ...item, threadCount: count });
      } else {
        out.push({ ...item, threadCount: 1 });
      }
    }
    return out;
  }, [filtered]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Unified Inbox
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            Gmail, WhatsApp & Discord Inbox
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            {unread} unread · synced via Gmail OAuth, OpenWA & Discord groups.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={syncing !== ""}
            onClick={() => syncChannel("gmail")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200 dark:border-white/10 text-xs font-bold shadow-sm hover:bg-slate-50 transition-colors disabled:opacity-60"
          >
            <Mail className="w-3.5 h-3.5 text-rose-500" />
            <span>{syncing === "gmail" ? "Syncing..." : "Sync Gmail"}</span>
          </button>
          <button
            type="button"
            disabled={syncing !== ""}
            onClick={() => syncChannel("whatsapp")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold shadow-sm transition-colors disabled:opacity-60"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{syncing === "whatsapp" ? "Syncing..." : "Sync WhatsApp"}</span>
          </button>
          <button
            type="button"
            disabled={syncing !== ""}
            onClick={() => syncChannel("discord")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#5865F2] text-white hover:opacity-90 text-xs font-bold shadow-sm transition-opacity disabled:opacity-60"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{syncing === "discord" ? "Syncing..." : "Sync Discord"}</span>
          </button>
          <button
            type="button"
            disabled={syncing !== ""}
            onClick={() => syncChannel("slack")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#4A154B] text-white hover:opacity-90 text-xs font-bold shadow-sm transition-opacity disabled:opacity-60"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{syncing === "slack" ? "Syncing..." : "Sync Slack"}</span>
          </button>
          <Link
            href="/dashboard/integrations"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-charcoal-900 text-white text-xs font-bold shadow-sm hover:opacity-90 transition-opacity"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Connect Auth</span>
          </Link>
          <div className="relative w-full sm:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sender or subject..."
              className="w-full pl-9 pr-4 py-2 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200 dark:border-white/10 text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>
      </div>

      {syncMsg && (
        <div className="rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)]">
          {syncMsg}
        </div>
      )}

      <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 shadow-sm text-xs font-semibold w-full sm:w-fit overflow-x-auto">
        {["ALL", "UNREAD", "Gmail", "WhatsApp", "Discord", "Slack", "HACKATHON", "COLLEGE", "STARTUP"].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 rounded-xl capitalize whitespace-nowrap transition-colors ${
              filter === tab
                ? "bg-charcoal-900 text-white"
                : "text-slate-600 dark:text-slate-300 hover:text-charcoal-900"
            }`}
          >
            {tab.toLowerCase()}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        <div className="lg:col-span-2 bg-white dark:bg-charcoal-800 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm overflow-hidden divide-y divide-slate-100 dark:divide-white/5">
          {loading ? (
            <div className="p-6 text-sm text-slate-400">Loading inbox...</div>
          ) : groupedThreads.length === 0 ? (
            <div className="p-6 text-sm text-slate-400">No messages found.</div>
          ) : (
            groupedThreads.map((email) => (
              <button
                key={email.id}
                onClick={() => open(email)}
                className={`w-full text-left p-5 transition-colors ${
                  selectedId === email.id ||
                  ((email.tag === "Discord" || email.tag === "WhatsApp" || email.tag === "Slack") &&
                    selected?.tag === email.tag &&
                    selected?.sender_email === email.sender_email)
                    ? "bg-slate-50 dark:bg-white/5"
                    : "hover:bg-slate-50/70 dark:hover:bg-white/5"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    {!email.is_read && <span className="w-2 h-2 rounded-full bg-charcoal-900 dark:bg-white shrink-0" />}
                    <span className={`text-sm truncate ${email.is_read ? "font-semibold" : "font-extrabold"}`}>
                      {email.sender}
                    </span>
                    {email.threadCount > 1 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                        {email.threadCount}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap">
                    {new Date(email.received_at).toLocaleDateString([], { month: "short", day: "numeric" })}
                  </span>
                </div>
                <h3 className={`text-xs mt-1.5 line-clamp-1 ${email.is_read ? "font-semibold text-slate-700 dark:text-slate-300" : "font-bold text-[var(--text-primary)]"}`}>
                  {email.subject}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1">{email.preview}</p>
                <span className={`inline-block mt-3 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${tagStyle(email.tag)}`}>
                  {email.tag}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-3 bg-white dark:bg-charcoal-800 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm p-6 sm:p-8">
          {!selected ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <InboxIcon className="w-10 h-10 mb-3 opacity-40" />
              <p className="text-sm">Select an email to read it.</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-slate-100 dark:border-white/5 pb-5">
                <div className="flex items-center justify-between gap-3">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${tagStyle(selected.tag)}`}>
                    {selected.tag}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(selected.received_at).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] mt-3 leading-snug">
                  {selected.subject}
                </h2>
                <div className="flex items-center gap-2 mt-3">
                  <div className="w-8 h-8 rounded-full bg-charcoal-900 text-white text-xs font-bold flex items-center justify-center">
                    {selected.sender.charAt(0)}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[var(--text-primary)]">{selected.sender}</div>
                    <div className="text-[11px] text-slate-400">{selected.sender_email}</div>
                  </div>
                </div>
              </div>

              {selected.tag === "Discord" || selected.tag === "WhatsApp" || selected.tag === "Slack" ? (
                <div className="space-y-3">
                  <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1 rounded-2xl bg-slate-50/70 dark:bg-black/20 p-3.5 border border-slate-200/60 dark:border-white/5">
                    {emails
                      .filter((m) => m.tag === selected.tag && m.sender_email === selected.sender_email)
                      .slice()
                      .reverse()
                      .map((chatMsg) => (
                        <div
                          key={chatMsg.id}
                          className="flex items-start gap-2.5 rounded-2xl p-3 bg-white dark:bg-charcoal-800 border border-slate-200/70 dark:border-white/10 shadow-2xs"
                        >
                          <div className="w-7 h-7 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {chatMsg.sender.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-xs text-[var(--text-primary)]">{chatMsg.sender}</span>
                              <span className="text-[10px] text-slate-400">
                                {new Date(chatMsg.received_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                              </span>
                            </div>
                            <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] whitespace-pre-line break-words">
                              {chatMsg.body || chatMsg.preview}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                  {selected.tag === "Discord" &&
                    (selected.body || "").startsWith("Connected Discord server/group:") && (
                      <div className="rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/40 px-3.5 py-2.5 text-[11px] text-indigo-900 dark:text-indigo-200 flex items-center justify-between gap-2">
                        <span>
                          Discord OAuth lists your servers. To pull live channel chat messages, add a Discord Bot Token (<code>Bot ...</code>) in Integrations.
                        </span>
                        <Link href="/dashboard/integrations" className="font-bold underline shrink-0">
                          Add Bot Token →
                        </Link>
                      </div>
                    )}
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] whitespace-pre-line">
                  {selected.body || selected.preview}
                </p>
              )}

              {selected.replied_at && (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    <Mail className="w-3 h-3" />
                    <span>Replied {new Date(selected.replied_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-emerald-900 dark:text-emerald-100 mt-2 whitespace-pre-line">
                    {selected.reply_body}
                  </p>
                </div>
              )}

              <div className="space-y-3 pt-2">
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  rows={8}
                  placeholder="Write a reply..."
                  className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-charcoal-900 border border-slate-200 dark:border-white/10 text-sm text-[var(--text-primary)] resize-none"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={draft}
                    disabled={drafting}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-gradient-to-r from-[#FFF0EB] to-[#F4ECFB] dark:from-orange-950/40 dark:to-purple-950/40 border border-slate-200 dark:border-white/10 text-xs font-bold text-[var(--text-primary)] disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{drafting ? "Drafting..." : "AI Draft Reply"}</span>
                  </button>
                  <button
                    onClick={send}
                    disabled={sending || !reply.trim()}
                    className="flex items-center gap-1.5 px-5 py-2 rounded-2xl bg-charcoal-900 text-white hover:bg-charcoal-800 text-xs font-bold disabled:opacity-40"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sending ? "Sending..." : "Send Reply"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
