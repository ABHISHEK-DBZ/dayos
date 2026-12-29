"use client";

import { API_BASE, fetchFromApi } from "@/lib/api";

import { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  Video,
  GraduationCap,
  Trophy,
  Zap,
  Sparkles,
  MapPin,
  Check,
  Filter,
} from "lucide-react";

interface CalendarItem {
  id: string;
  time: string;
  title: string;
  desc: string;
  category: "COLLEGE" | "STARTUP" | "HACKATHON" | "FOCUS" | "PERSONAL";
  day: number;
  location?: string;
  link?: string;
  theme: "mint" | "lavender" | "peach" | "blue" | "yellow";
}

export default function CalendarPage() {
  const [selectedDay, setSelectedDay] = useState(1);
  const [viewFilter, setViewFilter] = useState<string>("ALL");
  const [monthOffset, setMonthOffset] = useState(0);

  // Resolve the real date after mount so the static export never freezes on
  // its build day and hydration stays clean.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const current = new Date();
    setNow(current);
    setSelectedDay(current.getDate());
  }, []);

  const today = now ?? new Date(2026, 11, 1);
  const viewMonth = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const monthLabel = viewMonth.toLocaleDateString([], { month: "long", year: "numeric" });
  const monthLabelShort = viewMonth.toLocaleDateString([], { month: "short" });
  const daysInMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate();
  const firstWeekday = viewMonth.getDay();
  const isCurrentMonth = monthOffset === 0;

  const [events, setEvents] = useState<CalendarItem[]>([]);

  const [showAddEvent, setShowAddEvent] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventStart, setEventStart] = useState("09:00");
  const [eventCategory, setEventCategory] = useState<CalendarItem["category"]>("COLLEGE");
  const [syncing, setSyncing] = useState<"" | "google" | "notion">("");
  const [syncMsg, setSyncMsg] = useState("");

  // Fetch real calendar events from API
  const loadEvents = () => {
    fetchFromApi<any[]>("/api/v1/calendar/events")
      .then((data) => {
        if (Array.isArray(data)) {
          const mapped: CalendarItem[] = data.map((ev: any) => {
            const type = ev.event_type || "PERSONAL";
            const category =
              type === "CLASS" || type === "COLLEGE"
                ? "COLLEGE"
                : type === "HACKATHON"
                ? "HACKATHON"
                : type === "FOCUS"
                ? "FOCUS"
                : "STARTUP";
            const theme: "mint" | "lavender" | "peach" | "blue" =
              category === "COLLEGE"
                ? "mint"
                : category === "HACKATHON"
                ? "peach"
                : category === "FOCUS"
                ? "blue"
                : "lavender";

            return {
              id: ev.id,
              time: ev.start_time
                ? new Date(ev.start_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                : "10:00 AM",
              title: ev.title,
              desc: ev.description || "Scheduled calendar item",
              category: category as CalendarItem["category"],
              day: ev.start_time ? new Date(ev.start_time).getDate() : new Date().getDate(),
              location: ev.location,
              theme,
            };
          });
          setEvents(mapped);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const openAddEvent = () => {
    const day = isCurrentMonth ? selectedDay : 1;
    setEventDate(
      `${viewMonth.getFullYear()}-${String(viewMonth.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    );
    setShowAddEvent(true);
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || !eventDate) return;

    const start = new Date(`${eventDate}T${eventStart}`);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const res = await fetch(API_BASE + "/api/v1/calendar/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: eventTitle,
        description: null,
        event_type:
          eventCategory === "COLLEGE"
            ? "CLASS"
            : eventCategory === "STARTUP"
            ? "MEETING"
            : eventCategory,
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        location: null,
      }),
    });

    if (res.ok) {
      setEventTitle("");
      setShowAddEvent(false);
      setMonthOffset(0);
      setSelectedDay(start.getDate());
      loadEvents();
    }
  };

  const collegeCount = events.filter((ev) => ev.category === "COLLEGE").length;
  const startupCount = events.filter((ev) => ev.category === "STARTUP").length;
  const hackathonCount = events.filter((ev) => ev.category === "HACKATHON").length;

  const filteredEvents = events.filter((ev) => {
    const matchesDay = isCurrentMonth && ev.day === selectedDay;
    const matchesCategory = viewFilter === "ALL" || ev.category === viewFilter;
    return matchesDay && matchesCategory;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Schedule & Time Architecture
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            {monthLabel}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            College lectures, startup sprints, meetings and hackathon deadlines.
          </p>
        </div>

        {/* Filter Pills + Google Calendar / Notion Sync */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={syncing !== ""}
            onClick={async () => {
              setSyncing("google");
              setSyncMsg("");
              try {
                const res = await fetchFromApi<any>("/api/v1/calendar/sync-google", { method: "POST" });
                setSyncMsg(`Synced ${res.synced ?? 0} Google Calendar events.`);
                loadEvents();
              } catch (err: any) {
                setSyncMsg(err?.message || "Connect Google Calendar in Integrations first.");
              } finally {
                setSyncing("");
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 text-xs font-bold text-[var(--text-primary)] shadow-sm hover:bg-slate-50 transition-colors disabled:opacity-60"
          >
            {syncing === "google" ? "Syncing Google..." : "Sync Google Calendar"}
          </button>
          <button
            type="button"
            disabled={syncing !== ""}
            onClick={async () => {
              setSyncing("notion");
              setSyncMsg("");
              try {
                const res = await fetchFromApi<any>("/api/v1/calendar/sync-notion", { method: "POST" });
                setSyncMsg(`Synced ${res.synced ?? 0} Notion items to calendar.`);
                loadEvents();
              } catch (err: any) {
                setSyncMsg(err?.message || "Connect Notion in Integrations first.");
              } finally {
                setSyncing("");
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 text-xs font-bold text-[var(--text-primary)] shadow-sm hover:bg-slate-50 transition-colors disabled:opacity-60"
          >
            {syncing === "notion" ? "Syncing Notion..." : "Sync Notion"}
          </button>
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 shadow-sm text-xs font-semibold">
            {["ALL", "COLLEGE", "STARTUP", "HACKATHON", "FOCUS"].map((cat) => (
              <button
                key={cat}
                onClick={() => setViewFilter(cat)}
                className={`px-3 py-1.5 rounded-xl capitalize transition-colors ${
                  viewFilter === cat
                    ? "bg-charcoal-900 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-charcoal-900"
                }`}
              >
                {cat.toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Top Grid: Monthly Mini-Calendar Grid + Day Selector */}
      {syncMsg && (
        <div className="rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)]">
          {syncMsg}
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Monthly Calendar (Inspired by Reference 3 Schedule Widget) (4 cols) */}
        <div className="lg:col-span-4 bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-[var(--text-primary)]">
              {monthLabel}
            </h3>
            <div className="flex items-center gap-1">
              <button
                aria-label="Previous month"
                onClick={() => {
                  setMonthOffset(monthOffset - 1);
                  setSelectedDay(1);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-charcoal-700 text-slate-500"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                aria-label="Next month"
                onClick={() => {
                  setMonthOffset(monthOffset + 1);
                  setSelectedDay(1);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-charcoal-700 text-slate-500"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Calendar Days Header */}
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-400 pt-2">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar Days Grid */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold">
            {/* Empty slots before the 1st of the month */}
            {[...Array(firstWeekday)].map((_, i) => (
              <div key={`empty-${i}`} className="p-2" />
            ))}

            {/* Days of the selected month */}
            {[...Array(daysInMonth)].map((_, idx) => {
              const dayNum = idx + 1;
              const isSelected = isCurrentMonth && dayNum === selectedDay;
              const hasEvents = isCurrentMonth && events.some((e) => e.day === dayNum);

              return (
                <button
                  key={dayNum}
                  onClick={() => {
                    setSelectedDay(dayNum);
                    if (!isCurrentMonth) setMonthOffset(0);
                  }}
                  className={`p-2 rounded-xl transition-all relative flex flex-col items-center justify-center ${
                    isSelected
                      ? "bg-charcoal-900 text-white font-black shadow-xs scale-105"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-charcoal-700"
                  }`}
                >
                  <span>{dayNum}</span>
                  {hasEvents && !isSelected && (
                    <span className="w-1 h-1 rounded-full bg-purple-500 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Color Legend */}
          <div className="pt-4 border-t border-slate-100 dark:border-white/5 space-y-2 text-[11px]">
            <div className="flex items-center justify-between text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E8F8EE] border border-[#C4F0D3]" />
                College Timetable
              </span>
              <span className="font-semibold text-emerald-600">
                {collegeCount} {collegeCount === 1 ? "session" : "sessions"}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F4ECFB] border border-[#E7D6F8]" />
                Startup Sprints
              </span>
              <span className="font-semibold text-purple-600">
                {startupCount} {startupCount === 1 ? "sync" : "syncs"}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFF0EB] border border-[#FDD9CE]" />
                Hackathon Sprint
              </span>
              <span className="font-semibold text-orange-600">
                {hackathonCount} {hackathonCount === 1 ? "sprint" : "sprints"}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Daily Schedule with Timeline Connectors (8 cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-charcoal-800 rounded-3xl p-6 sm:p-8 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
                Schedule for {monthLabelShort} {selectedDay}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {filteredEvents.length} events scheduled for this day
              </p>
            </div>

            <button
              onClick={openAddEvent}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-charcoal-900 text-white text-xs font-bold hover:bg-charcoal-800"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Event</span>
            </button>
          </div>

          {/* Events List with Timeline Connectors */}
          <div className="space-y-4 relative before:absolute before:left-5 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200 dark:before:bg-charcoal-700">
            {filteredEvents.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No events scheduled for this day. Enjoy your uninterrupted focus time!
              </div>
            ) : (
              filteredEvents.map((ev) => (
                <div key={ev.id} className="relative flex items-start gap-4">
                  {/* Timeline Node Badge */}
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ring-4 ring-white dark:ring-charcoal-800 z-10 font-bold text-xs ${
                      ev.theme === "mint"
                        ? "bg-emerald-100 text-emerald-800"
                        : ev.theme === "lavender"
                        ? "bg-purple-100 text-purple-800"
                        : ev.theme === "peach"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-sky-100 text-sky-800"
                    }`}
                  >
                    {ev.category === "COLLEGE" ? (
                      <GraduationCap className="w-4 h-4" />
                    ) : ev.category === "HACKATHON" ? (
                      <Trophy className="w-4 h-4" />
                    ) : ev.category === "STARTUP" ? (
                      <Video className="w-4 h-4" />
                    ) : (
                      <Clock className="w-4 h-4" />
                    )}
                  </div>

                  {/* Pastel Event Card Container */}
                  <div
                    className={`flex-1 p-5 rounded-2xl border transition-all ${
                      ev.theme === "mint"
                        ? "bg-[#E8F8EE] border-[#C4F0D3] dark:bg-emerald-950/20 dark:border-emerald-800/30 text-emerald-950 dark:text-emerald-100"
                        : ev.theme === "lavender"
                        ? "bg-[#F4ECFB] border-[#E7D6F8] dark:bg-purple-950/20 dark:border-purple-800/30 text-purple-950 dark:text-purple-100"
                        : ev.theme === "peach"
                        ? "bg-[#FFF0EB] border-[#FDD9CE] dark:bg-orange-950/20 dark:border-orange-900/30 text-orange-950 dark:text-orange-100"
                        : "bg-[#EBF5FE] border-[#CEE7FE] dark:bg-sky-950/20 dark:border-sky-800/30 text-sky-950 dark:text-sky-100"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h4 className="font-extrabold text-sm sm:text-base">{ev.title}</h4>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/70 dark:bg-white/10 shrink-0">
                        {ev.time}
                      </span>
                    </div>

                    <p className="text-xs opacity-90 mt-1">{ev.desc}</p>

                    {ev.location && (
                      <div className="flex items-center gap-3 mt-3 pt-2 border-t border-black/5 dark:border-white/5 text-[11px] font-semibold">
                        <span className="flex items-center gap-1 opacity-75">
                          <MapPin className="w-3 h-3" />
                          {ev.location}
                        </span>
                        {ev.link && (
                          <a
                            href={ev.link}
                            target="_blank"
                            rel="noreferrer"
                            className="font-bold underline hover:opacity-100"
                          >
                            Join Meeting →
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {showAddEvent && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-charcoal-800 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-white/10 shadow-floating space-y-4">
            <h3 className="font-bold text-lg text-[var(--text-primary)]">Add Event</h3>
            <form onSubmit={handleCreateEvent} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500">Title</label>
                <input
                  type="text"
                  required
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  placeholder="Event title..."
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-charcoal-700 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Date</label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-charcoal-700 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Start</label>
                  <input
                    type="time"
                    required
                    value={eventStart}
                    onChange={(e) => setEventStart(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-charcoal-700 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Category</label>
                <select
                  value={eventCategory}
                  onChange={(e) => setEventCategory(e.target.value as CalendarItem["category"])}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-charcoal-700 text-xs"
                >
                  <option value="COLLEGE">College</option>
                  <option value="STARTUP">Startup</option>
                  <option value="HACKATHON">Hackathon</option>
                  <option value="FOCUS">Focus</option>
                  <option value="PERSONAL">Personal</option>
                </select>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddEvent(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-charcoal-900 text-white hover:bg-charcoal-800"
                >
                  Create Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
