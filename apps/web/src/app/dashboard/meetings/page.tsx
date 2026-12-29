"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Video } from "lucide-react";
import { fetchFromApi } from "@/lib/api";
import { SlideStepModal } from "@/components/SlideStepModal";

interface Meeting {
  id: string;
  title: string;
  platform: string;
  summary?: string | null;
  decisions?: string[];
  action_items?: Array<Record<string, unknown>>;
  transcript_url?: string | null;
  created_at: string;
}

const themes = ["lavender", "peach", "mint"] as const;

function platformLabel(p: string) {
  return p.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function MeetingsPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const load = () => {
    setLoading(true);
    fetchFromApi<Meeting[]>("/api/v1/calendar/meetings")
      .then((data) => setMeetings(Array.isArray(data) ? data : []))
      .catch(() => setMeetings([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      <SlideStepModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add Meeting"
        subtitle="Google Meet & Zoom"
        submitLabel="Save Meeting"
        steps={[
          { key: "title", label: "Meeting Title", placeholder: "e.g. Sprint Architecture Review", required: true },
          {
            key: "platform",
            label: "Platform",
            type: "select",
            defaultValue: "GOOGLE_MEET",
            options: [
              { label: "Google Meet", value: "GOOGLE_MEET" },
              { label: "Zoom", value: "ZOOM" },
            ],
          },
          { key: "summary", label: "Agenda / Notes (optional)", type: "textarea", placeholder: "Key discussion points..." },
        ]}
        onSubmit={async (v) => {
          await fetchFromApi("/api/v1/calendar/meetings", {
            method: "POST",
            body: JSON.stringify({
              title: v.title,
              platform: v.platform || "GOOGLE_MEET",
              summary: v.summary || undefined,
            }),
          });
          load();
        }}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Executive Audio & Video
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            Meeting Intelligence
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Connect Google Meet & Zoom auth for summaries, decisions, and action items.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/integrations"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200 dark:border-white/10 text-xs font-bold shadow-sm"
          >
            <Video className="w-3.5 h-3.5 text-emerald-500" />
            <span>Connect GMeet / Zoom</span>
          </Link>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-charcoal-900 text-white text-xs font-bold shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Meeting</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-sm text-slate-400">Loading meetings...</div>
      ) : meetings.length === 0 ? (
        <div className="p-8 text-sm text-slate-400">No meetings recorded yet.</div>
      ) : (
        <div className="space-y-6">
          {meetings.map((m, idx) => {
            const theme = themes[idx % themes.length];
            return (
              <div
                key={m.id}
                className={`p-6 sm:p-8 rounded-3xl border transition-all ${
                  theme === "lavender"
                    ? "bg-[#F4ECFB] border-[#E7D6F8] dark:bg-purple-950/20 dark:border-purple-800/30 text-purple-950 dark:text-purple-100"
                    : theme === "peach"
                    ? "bg-[#FFF0EB] border-[#FDD9CE] dark:bg-orange-950/20 dark:border-orange-900/30 text-orange-950 dark:text-orange-100"
                    : "bg-[#E8F8EE] border-[#C4F0D3] dark:bg-emerald-950/20 dark:border-emerald-800/30 text-emerald-950 dark:text-emerald-100"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black/5 dark:border-white/5 gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/70 dark:bg-white/10">
                      {platformLabel(m.platform)}
                    </span>
                    <h3 className="text-xl font-extrabold mt-2">{m.title}</h3>
                  </div>

                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/80 dark:bg-charcoal-800">
                    {new Date(m.created_at).toLocaleString()}
                  </span>
                </div>

                {m.summary && (
                  <div className="pt-4 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider opacity-75">
                      Executive Synthesis
                    </h4>
                    <p className="text-xs sm:text-sm leading-relaxed opacity-90">{m.summary}</p>
                  </div>
                )}

                {m.decisions && m.decisions.length > 0 && (
                  <div className="pt-4 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider opacity-75">
                      Key Decisions Agreed
                    </h4>
                    <ul className="space-y-1.5 text-xs font-medium pl-1">
                      {m.decisions.map((d, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-emerald-600 font-bold">✓</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {m.action_items && m.action_items.length > 0 && (
                  <div className="pt-4 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider opacity-75">
                      Extracted Action Items
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {m.action_items.map((a, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-2xl bg-white/80 dark:bg-charcoal-800 text-xs flex items-center justify-between"
                        >
                          <div>
                            <div className="font-bold text-[var(--text-primary)]">
                              {String(a.task ?? "Follow up")}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Assigned: {String(a.owner ?? "Unassigned")}
                            </div>
                          </div>
                          <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
                            Due {String(a.dueDate ?? a.due ?? "TBD")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
