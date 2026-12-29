"use client";

import { API_BASE, fetchFromApi } from "@/lib/api";
import { useRealtime } from "@/lib/realtime";
import { useAuth } from "@/components/AuthProvider";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  Mic,
  Calendar,
  CheckCircle2,
  Circle,
  Plus,
  ArrowUpRight,
  Send,
  Zap,
  TrendingUp,
  Wallet,
  Mail,
  Users,
  Video,
  Clock,
  Check,
  ChevronRight,
  Flame,
  Play,
  Pause,
  AlertCircle,
  FolderKanban,
  GraduationCap,
  Trophy,
  MoreHorizontal,
  X,
  Volume2,
} from "lucide-react";

interface TaskItem {
  id: string;
  title: string;
  priority: "High" | "Medium" | "Low";
  completed: boolean;
  tag: string;
  due: string;
}

interface ProjectItem {
  id: string;
  title: string;
  category: string;
  progress: number;
  taskCount: number;
  deadline: string;
  colorTheme: "lavender" | "mint" | "blue" | "peach";
}

interface EventItem {
  id: string;
  title: string;
  type: string;
  time: string;
  day: string;
  description: string;
  theme: "lavender" | "blue" | "yellow" | "mint";
}

export default function ExecutiveDashboard() {
  const { user } = useAuth();
  const firstName = user?.full_name?.trim().split(/\s+/)[0] || "there";

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [inboxMessages, setInboxMessages] = useState<
    Array<{ id: string; sender: string; subject: string; preview: string; tag: string; is_read: boolean }>
  >([]);
  const [loadingWorkspace, setLoadingWorkspace] = useState(true);

  // AI Command Center State
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiThinking, setAiThinking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [aiResult, setAiResult] = useState<{
    text: string;
    actions: { id: string; title: string; detail: string }[];
  } | null>(null);
  const [actionConfirmed, setActionConfirmed] = useState(false);

  // Focus Timer State
  const [focusActive, setFocusActive] = useState(false);
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);

  useEffect(() => {
    let interval: any = null;
    if (focusActive && focusSeconds > 0) {
      interval = setInterval(() => {
        setFocusSeconds((prev) => prev - 1);
      }, 1000);
    } else if (focusSeconds === 0) {
      setFocusActive(false);
    }
    return () => clearInterval(interval);
  }, [focusActive, focusSeconds]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s < 10 ? "0" : ""}${s}`;
  };

  const toggleFocus = () => {
    if (!focusActive && focusSeconds === 0) setFocusSeconds(25 * 60);
    setFocusActive((prev) => !prev);
  };

  // Dates are computed after mount: the app is statically exported, so a
  // build-time date would go stale and mismatch on hydration.
  const [clock, setClock] = useState<{
    greeting: string;
    dateShort: string;
    dateLong: string;
    time: string;
  } | null>(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hour = now.getHours();
      setClock({
        greeting:
          hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening",
        dateShort: now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        dateLong: now.toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        time: now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      });
    };
    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  const greeting = clock?.greeting ?? "Hello";

  const loadTasks = async () => {
    try {
      const r = await fetch(API_BASE + "/api/v1/tasks");
      const data = r.ok ? await r.json() : [];
      if (Array.isArray(data)) {
        const mapped: TaskItem[] = data.slice(0, 6).map((t: any) => {
          const priority: "High" | "Medium" | "Low" =
            t.priority === "HIGH" ? "High" : t.priority === "LOW" ? "Low" : "Medium";
          return {
            id: t.id,
            title: t.title,
            priority,
            completed: Boolean(t.is_completed),
            tag: t.source || "Workspace",
            due: t.due_date
              ? new Date(t.due_date).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "Today",
          };
        });
        setTasks(mapped);
      }
    } catch {}
  };

  // Fetch the workspace in parallel: tasks, calendar events, projects
  const loadWorkspace = async () => {
    try {
      const [tasksRes, eventsRes, projectsRes, inboxRes] = await Promise.all([
        fetchFromApi<any[]>("/api/v1/tasks").catch(() => []),
        fetchFromApi<any[]>("/api/v1/calendar/events").catch(() => []),
        fetchFromApi<any[]>("/api/v1/projects").catch(() => []),
        fetchFromApi<any[]>("/api/v1/inbox").catch(() => []),
      ]);
      if (Array.isArray(inboxRes)) {
        setInboxMessages(inboxRes.slice(0, 4));
      }

      if (Array.isArray(tasksRes)) {
        setTasks(
          tasksRes.slice(0, 6).map((t: any) => {
            const priority: "High" | "Medium" | "Low" =
              t.priority === "HIGH" ? "High" : t.priority === "LOW" ? "Low" : "Medium";
            return {
              id: t.id,
              title: t.title,
              priority,
              completed: Boolean(t.is_completed),
              tag: t.source || "Workspace",
              due: t.due_date
                ? new Date(t.due_date).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "Today",
            };
          })
        );
      }

      if (Array.isArray(eventsRes)) {
        const colorList: EventItem["theme"][] = ["lavender", "blue", "yellow", "mint"];
        setEvents(
          eventsRes.slice(0, 4).map((e: any, idx: number) => ({
            id: e.id,
            title: e.title,
            type: (e.event_type || "EVENT").replace(/_/g, " "),
            time: e.start_time
              ? `Start at ${new Date(e.start_time).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}`
              : "",
            day: e.start_time
              ? new Date(e.start_time).toLocaleDateString([], {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })
              : "Upcoming",
            description: e.description || "",
            theme: colorList[idx % colorList.length],
          }))
        );
      }

      if (Array.isArray(projectsRes)) {
        const colorList: ("lavender" | "mint" | "blue" | "peach")[] = [
          "lavender",
          "blue",
          "peach",
          "mint",
        ];
        setProjects(
          projectsRes.map((p: any, idx: number) => ({
            id: p.id,
            title: p.title,
            category: p.category || "Project",
            progress: p.progress_percent ?? 0,
            taskCount: p.task_count ?? 0,
            deadline: p.deadline
              ? new Date(p.deadline).toLocaleDateString([], { month: "short", day: "numeric" })
              : "Upcoming",
            colorTheme: colorList[idx % colorList.length],
          }))
        );
      }
    } finally {
      setLoadingWorkspace(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Any write anywhere in the workspace pushes an event; refetch quietly.
  const liveState = useRealtime(() => loadWorkspace());

  const toggleTask = async (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    const nextCompleted = !target.completed;
    setTasks(tasks.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t)));

    try {
      await fetch(`${API_BASE}/api/v1/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          is_completed: nextCompleted,
          status: nextCompleted ? "DONE" : "IN_PROGRESS",
        }),
      });
    } catch {}
  };

  const handleAiExecute = async (query?: string) => {
    const textToAsk = query || aiPrompt;
    if (!textToAsk.trim()) return;

    setAiThinking(true);
    setActionConfirmed(false);

    try {
      const res = await fetch(API_BASE + "/api/v1/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToAsk }),
      });

      if (res.ok) {
        const json = await res.json();
        const actions = (json.proposed_actions || []).map((a: any) => ({
          id: a.id,
          title: a.title,
          detail:
            Object.entries(a.parameters || {})
              .map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`)
              .join(" · ") || (a.action_type || "action").replace(/_/g, " "),
        }));
        setAiResult({
          text: json.reply || "I have analyzed your workload.",
          actions,
        });
      } else {
        throw new Error();
      }
    } catch {
      setAiResult({
        text: `I could not reach the AI service for "${textToAsk}". Check that the backend is running.`,
        actions: [],
      });
    } finally {
      setAiThinking(false);
    }
  };

  const approveActions = async () => {
    if (!aiResult?.actions.length) {
      setActionConfirmed(true);
      return;
    }
    await Promise.all(
      aiResult.actions.map((a) =>
        fetch(`${API_BASE}/api/v1/ai/actions/${a.id}/approve`, { method: "POST" })
      )
    );
    setActionConfirmed(true);
    loadTasks();
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = tasks.filter((t) => !t.completed).length;
  const totalCount = tasks.length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-28 sm:pb-20">
      {/* 1. Header Greeting & Quick Subtitle */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">
            {greeting}, {firstName}.
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-1 font-normal">
            Everything important, beautifully organised.
          </p>
        </div>

        {/* Quick Date & Focus Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {clock && (
            <div
              suppressHydrationWarning
              className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-[var(--text-primary)] shadow-xs tabular-nums"
            >
              <span>{clock.dateLong}</span>
              <span className="text-slate-300 dark:text-white/20">•</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">{clock.time}</span>
            </div>
          )}
          <div
            className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-semibold ${
              liveState === "live"
                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/40"
                : liveState === "offline"
                ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/40"
                : "bg-slate-50 dark:bg-charcoal-800 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-white/10"
            }`}
            title={
              liveState === "live"
                ? "Connected to the live event stream"
                : liveState === "offline"
                ? "Backend unreachable - showing last known data"
                : "Connecting to the event stream"
            }
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                liveState === "live"
                  ? "bg-emerald-500 animate-pulse"
                  : liveState === "offline"
                  ? "bg-amber-500"
                  : "bg-slate-400"
              }`}
            />
            {liveState === "live" ? "Live" : liveState === "offline" ? "Offline" : "Connecting"}
          </div>

          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 shadow-sm text-xs font-semibold text-slate-700 dark:text-slate-200">
            <Calendar className="w-3.5 h-3.5 text-blue-500" />
            <span className="sm:hidden">{clock?.dateShort ?? ""}</span>
            <span className="hidden sm:inline">{clock?.dateLong ?? ""}</span>
          </div>

          <button
            onClick={toggleFocus}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl border transition-all text-xs font-semibold shadow-sm ${
              focusActive
                ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/60"
                : "bg-white dark:bg-charcoal-800 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-white/10 hover:border-slate-300"
            }`}
          >
            {focusActive ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
                <span>Focus: {formatTimer(focusSeconds)}</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                <span>Start Focus</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Top Statistic Counter Pills */}
      <motion.div
        initial={{ opacity: 0, transform: "translateY(8px)" }}
        animate={{ opacity: 1, transform: "translateY(0px)" }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-3 gap-3 sm:gap-4 max-w-xl"
      >
        <div className="bg-[#EBF5FE] dark:bg-sky-950/30 border border-[#CEE7FE] dark:border-sky-800/40 rounded-2xl sm:rounded-3xl p-3 sm:p-4 text-center transition-transform duration-150 hover:-translate-y-0.5">
          <div className="text-xl sm:text-2xl font-black text-sky-900 dark:text-sky-200 font-mono-tabular">
            {totalCount}
          </div>
          <div className="text-[11px] sm:text-xs font-medium text-sky-700 dark:text-sky-300">
            Total Tasks
          </div>
        </div>

        <div className="bg-[#E8F8EE] dark:bg-emerald-950/30 border border-[#C4F0D3] dark:border-emerald-800/40 rounded-2xl sm:rounded-3xl p-3 sm:p-4 text-center transition-transform duration-150 hover:-translate-y-0.5 relative overflow-hidden">
          <div className="text-xl sm:text-2xl font-black text-emerald-900 dark:text-emerald-200 font-mono-tabular">
            {completedCount}
          </div>
          <div className="text-[11px] sm:text-xs font-medium text-emerald-700 dark:text-emerald-300">
            Completed
          </div>
        </div>

        <div className="bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 rounded-2xl sm:rounded-3xl p-3 sm:p-4 text-center shadow-sm transition-transform duration-150 hover:-translate-y-0.5">
          <div className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 font-mono-tabular">
            {pendingCount}
          </div>
          <div className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
            Upcoming
          </div>
        </div>
      </motion.div>

      {/* 3. Main Asymmetric 3-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================= */}
        {/* LEFT COLUMN (4 Cols): Today's Plan, Tasks & Active Projects */}
        {/* ========================================================= */}
        <div className="lg:col-span-4 space-y-6">
          {/* Priority Tasks Container */}
          <div className="bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-base text-[var(--text-primary)]">
                  Today&apos;s Priority Tasks
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">Focused execution list</p>
              </div>
              <Link
                href="/dashboard/tasks"
                className="w-7 h-7 rounded-full bg-slate-100 dark:bg-charcoal-700 hover:bg-slate-200 dark:hover:bg-charcoal-600 flex items-center justify-center text-slate-600 dark:text-slate-300 text-xs transition-colors"
                title="Add Task"
              >
                <Plus className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Task list items */}
            <div className="space-y-2.5">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={task.completed}
                  onClick={() => toggleTask(task.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      toggleTask(task.id);
                    }
                  }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    task.completed
                      ? "bg-slate-50/70 dark:bg-charcoal-850/50 border-slate-200/50 dark:border-white/5 opacity-60"
                      : task.priority === "High"
                      ? "bg-[#FFF0EB] dark:bg-orange-950/20 border-[#FDD9CE] dark:border-orange-900/30 text-orange-950 dark:text-orange-100"
                      : "bg-white dark:bg-charcoal-750 border-slate-200/70 dark:border-white/10 hover:border-slate-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 w-4 h-4 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                      task.completed
                        ? "bg-emerald-600 text-white"
                        : "border border-slate-300 dark:border-slate-500 group-hover:border-emerald-600"
                    }`}
                  >
                    {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>

                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-xs font-semibold leading-snug truncate ${
                        task.completed ? "line-through text-slate-400" : ""
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                      <span className="px-1.5 py-0.5 rounded-md bg-white/70 dark:bg-white/10 font-medium">
                        {task.tag}
                      </span>
                      <span>•</span>
                      <span>{task.due}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Projects Cards (Reference 1 pastel blocks) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-bold text-base text-[var(--text-primary)]">Active Projects</h2>
              <Link
                href="/dashboard/projects"
                className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-0.5"
              >
                <span>View all</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {projects.map((p) => {
              const palette =
                p.colorTheme === "lavender"
                  ? {
                      card: "bg-[#F4ECFB] dark:bg-purple-950/30 border-[#E7D6F8] dark:border-purple-800/40",
                      text: "text-purple-950 dark:text-purple-100",
                      sub: "text-purple-800/80 dark:text-purple-300",
                      bar: "bg-purple-600",
                      track: "bg-purple-200/80 dark:bg-purple-900/60",
                      pill: "bg-purple-200/80 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300",
                    }
                  : p.colorTheme === "blue"
                  ? {
                      card: "bg-[#EBF5FE] dark:bg-sky-950/30 border-[#CEE7FE] dark:border-sky-800/40",
                      text: "text-sky-950 dark:text-sky-100",
                      sub: "text-sky-800/80 dark:text-sky-300",
                      bar: "bg-sky-600",
                      track: "bg-sky-200/80 dark:bg-sky-900/60",
                      pill: "bg-sky-200/80 dark:bg-sky-900/50 text-sky-800 dark:text-sky-300",
                    }
                  : p.colorTheme === "mint"
                  ? {
                      card: "bg-[#E8F8EE] dark:bg-emerald-950/30 border-[#C4F0D3] dark:border-emerald-800/40",
                      text: "text-emerald-950 dark:text-emerald-100",
                      sub: "text-emerald-800/80 dark:text-emerald-300",
                      bar: "bg-emerald-600",
                      track: "bg-emerald-200/80 dark:bg-emerald-900/60",
                      pill: "bg-emerald-200/80 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300",
                    }
                  : {
                      card: "bg-[#FFF0EB] dark:bg-orange-950/20 border-[#FDD9CE] dark:border-orange-900/30",
                      text: "text-orange-950 dark:text-orange-100",
                      sub: "text-orange-800/80 dark:text-orange-300",
                      bar: "bg-orange-600",
                      track: "bg-orange-200/80 dark:bg-orange-900/60",
                      pill: "bg-orange-200/80 dark:bg-orange-900/50 text-orange-800 dark:text-orange-300",
                    };

              return (
                <div
                  key={p.id}
                  className={`${palette.card} border rounded-3xl p-5 space-y-3 transition-transform hover:-translate-y-1`}
                >
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <span className={`inline-block max-w-full truncate align-top text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${palette.pill}`}>
                        {p.category}
                      </span>
                      <h3 className={`font-extrabold text-lg mt-2 ${palette.text}`}>{p.title}</h3>
                      <p className={`text-xs ${palette.sub}`}>{p.taskCount} tasks</p>
                    </div>
                    <span className={`text-xs font-bold ${palette.text} bg-white/70 dark:bg-white/10 px-2.5 py-1 rounded-full whitespace-nowrap`}>
                      {p.progress}%
                    </span>
                  </div>

                  <div className="pt-2">
                    <div className={`flex justify-between text-xs font-semibold ${palette.text} mb-1.5`}>
                      <span>Progress</span>
                      <span>{p.deadline}</span>
                    </div>
                    <div className={`w-full h-2 rounded-full ${palette.track} overflow-hidden`}>
                      <div className={`h-full ${palette.bar} rounded-full`} style={{ width: `${p.progress}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ========================================================= */}
        {/* CENTRE COLUMN (5 Cols): AI Command Centre, Schedule Timeline & Meetings */}
        {/* ========================================================= */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Executive Command Centre */}
          <div className="bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-2xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-bold text-base text-[var(--text-primary)]">
                    AI Executive Dispatch
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">Natural voice & text steering</p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold border border-emerald-200 dark:border-emerald-800/40">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Ready
              </span>
            </div>

            {/* Input bar */}
            <div className="relative">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAiExecute()}
                placeholder="Ask DAYOS: 'Plan my day around college schedule'..."
                className="w-full pl-4 pr-24 py-3 rounded-2xl bg-slate-50 dark:bg-charcoal-700/60 border border-slate-200/80 dark:border-white/10 text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-purple-400"
              />

              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsRecording(!isRecording)}
                  className={`p-2 rounded-xl transition-colors ${
                    isRecording
                      ? "bg-rose-500 text-white animate-pulse"
                      : "text-slate-400 hover:text-purple-600 hover:bg-slate-100 dark:hover:bg-charcoal-600"
                  }`}
                  title={isRecording ? "Listening..." : "Voice Input"}
                >
                  <Mic className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleAiExecute()}
                  disabled={aiThinking || !aiPrompt.trim()}
                  className="p-2 rounded-xl bg-charcoal-900 text-white hover:bg-charcoal-800 disabled:opacity-40 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Suggested Command Pills */}
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                "Plan day around OS lecture",
                "Summarize pending Khata dues",
                "Check hackathon sprint tasks",
              ].map((cmd) => (
                <button
                  key={cmd}
                  onClick={() => {
                    setAiPrompt(cmd);
                    handleAiExecute(cmd);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-charcoal-700 text-slate-600 dark:text-slate-300 hover:bg-purple-50 hover:text-purple-700 dark:hover:bg-purple-950/40 text-[11px] font-medium transition-colors"
                >
                  {cmd}
                </button>
              ))}
            </div>

            {/* AI Action Preview Card (when requested) */}
            {aiResult && (
              <div className="bg-[#FEF9E7] dark:bg-amber-950/30 border border-[#FDECB5] dark:border-amber-800/40 rounded-2xl p-4 text-xs space-y-3 animate-fade-in">
                <div className="flex items-center justify-between text-amber-900 dark:text-amber-200">
                  <span className="font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    {aiResult.actions[0]?.title || "Executive Response"}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200/80 dark:bg-amber-900/60">
                    {aiResult.actions.length
                      ? `${aiResult.actions.length} proposed action${aiResult.actions.length > 1 ? "s" : ""}`
                      : "Recommendation"}
                  </span>
                </div>

                <p className="text-amber-950 dark:text-amber-100 font-medium">
                  {aiResult.text}
                </p>

                {aiResult.actions.length > 0 && (
                  <div className="space-y-1.5 pl-2 border-l-2 border-amber-300 dark:border-amber-700 text-[11px] text-amber-900 dark:text-amber-200">
                    {aiResult.actions.map((item) => (
                      <div key={item.id}>
                        • <span className="font-semibold">{item.title}</span> — {item.detail}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    onClick={() => setAiResult(null)}
                    className="px-3 py-1 rounded-xl bg-white dark:bg-charcoal-800 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50"
                  >
                    Dismiss
                  </button>
                  <button
                    onClick={approveActions}
                    disabled={actionConfirmed || aiResult.actions.length === 0}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                      actionConfirmed
                        ? "bg-emerald-600 text-white"
                        : "bg-charcoal-900 text-white hover:bg-charcoal-800"
                    }`}
                  >
                    {actionConfirmed ? "Approved & Synced ✓" : "Approve Schedule"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Calendar Timeline & Connected Milestone Cards (Inspired by Reference 1 central path) */}
          <div className="bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-base text-[var(--text-primary)]">
                  Calendar Milestones
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">Connected day progression</p>
              </div>
              <Link
                href="/dashboard/calendar"
                className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline"
              >
                Open Calendar
              </Link>
            </div>

            {/* Connected node blocks (Real Data from Calendar Events & Tasks) */}
            {loadingWorkspace ? (
              <div className="space-y-3" role="status" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-16 rounded-2xl bg-slate-100 dark:bg-charcoal-700/50 animate-pulse" />
                ))}
              </div>
            ) : events.length === 0 && tasks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 dark:border-white/10 p-6 text-center text-xs text-slate-400">
                No calendar milestones yet. Add events in Calendar or create tasks to see your live progression.
              </div>
            ) : (
              <div className="space-y-4 relative before:absolute before:left-5 before:top-4 before:bottom-4 before:w-0.5 before:border-l-2 before:border-dashed before:border-slate-200 dark:before:border-charcoal-600">
                {(events.length > 0 ? events.slice(0, 3) : tasks.slice(0, 3).map((t, idx) => ({
                  id: t.id,
                  title: t.title,
                  type: t.tag,
                  time: t.due,
                  day: t.priority,
                  description: t.completed ? "Completed task" : "Active workspace task",
                  theme: (idx === 0 ? "mint" : idx === 1 ? "blue" : "yellow") as EventItem["theme"],
                }))).map((m, idx) => (
                  <div key={m.id} className="relative flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 ring-4 ring-white dark:ring-charcoal-800 z-10 font-bold text-xs">
                      {idx + 1}
                    </div>
                    <div className="flex-1 p-4 rounded-2xl bg-slate-50 dark:bg-charcoal-750 border border-slate-200/80 dark:border-white/10">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-bold text-xs sm:text-sm text-[var(--text-primary)] truncate">
                          {m.title}
                        </h4>
                        <span className="text-[10px] font-semibold text-slate-500 bg-white dark:bg-charcoal-700 px-2 py-0.5 rounded-full shrink-0">
                          {m.time || m.day}
                        </span>
                      </div>
                      {m.description && (
                        <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">
                          {m.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN (3 Cols): "My Events", Deadlines & Sticky Notes */}
        {/* ========================================================= */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-bold text-base text-[var(--text-primary)] flex items-center gap-1.5">
              <span>My Events</span>
            </h2>
            <Link
              href="/dashboard/meetings"
              className="text-xs font-semibold text-slate-500 hover:text-[var(--text-primary)]"
            >
              See all
            </Link>
          </div>

          {events.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-200 dark:border-white/10 p-4 text-xs text-slate-400">
              No events scheduled.
            </div>
          )}

          {events.map((ev) => (
            <div
              key={ev.id}
              className={`rounded-3xl p-4 space-y-2 transition-transform hover:-translate-y-0.5 ${
                ev.theme === "lavender"
                  ? "bg-[#F4ECFB] dark:bg-purple-950/30 border border-[#E7D6F8] dark:border-purple-800/40 text-purple-950 dark:text-purple-100"
                  : ev.theme === "blue"
                  ? "bg-[#EBF5FE] dark:bg-sky-950/30 border border-[#CEE7FE] dark:border-sky-800/40 text-sky-950 dark:text-sky-100"
                  : ev.theme === "yellow"
                  ? "bg-[#FEF9E7] dark:bg-amber-950/30 border border-[#FDECB5] dark:border-amber-800/40 text-amber-950 dark:text-amber-100"
                  : "bg-[#E8F8EE] dark:bg-emerald-950/30 border border-[#C4F0D3] dark:border-emerald-800/40 text-emerald-950 dark:text-emerald-100"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="capitalize">{ev.type.toLowerCase()}</span>
                <span className="text-[11px] opacity-75">{ev.day}</span>
              </div>

              <p className="text-xs leading-relaxed font-medium">{ev.title}</p>

              {ev.time && (
                <div className="pt-1">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 dark:bg-white/10 text-[11px] font-bold shadow-2xs">
                    <Clock className="w-3 h-3" />
                    {ev.time}
                  </span>
                </div>
              )}
            </div>
          ))}

          {/* Discord, WhatsApp & Gmail Messages Group */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-indigo-500" />
                <span>Discord & Inbox Groups</span>
              </h3>
              <Link
                href="/dashboard/inbox"
                className="text-xs font-semibold text-slate-500 hover:text-[var(--text-primary)]"
              >
                Open Inbox
              </Link>
            </div>
            {inboxMessages.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-200 dark:border-white/10 p-4 text-xs text-slate-400">
                No Discord, WhatsApp, or Gmail messages synced yet.
              </div>
            ) : (
              inboxMessages.map((msg) => (
                <Link
                  key={msg.id}
                  href="/dashboard/inbox"
                  className="block rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200/70 dark:border-white/10 p-3.5 hover:border-indigo-400/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-[var(--text-primary)] truncate">{msg.sender}</span>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-300 font-bold text-[10px] shrink-0">
                      {msg.tag}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate mt-1">
                    {msg.subject}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{msg.preview}</p>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 4. Bottom Floating Quick-Action Dock — Centered & Responsive */}
      <div className="hidden md:flex sticky bottom-4 z-30 justify-center pointer-events-none">
        <div className="pointer-events-auto bg-charcoal-900 text-white px-5 py-3 rounded-full shadow-floating border border-charcoal-700/80 flex items-center gap-3.5 backdrop-blur-md">
          <Link
            href="/dashboard/ai-executive"
            className="w-10 h-10 rounded-full bg-purple-500 hover:scale-105 transition-transform flex items-center justify-center text-white btn-press"
            title="AI Executive"
            aria-label="AI Executive"
          >
            <Sparkles className="w-4 h-4" />
          </Link>
          <Link
            href="/dashboard/finance"
            className="w-10 h-10 rounded-full bg-emerald-500 hover:scale-105 transition-transform flex items-center justify-center text-white btn-press"
            title="Finance & Khata"
            aria-label="Finance and Khata"
          >
            <Wallet className="w-4 h-4" />
          </Link>
          <Link
            href="/dashboard/calendar"
            className="w-10 h-10 rounded-full bg-sky-500 hover:scale-105 transition-transform flex items-center justify-center text-white btn-press"
            title="Calendar Schedule"
            aria-label="Calendar"
          >
            <Calendar className="w-4 h-4" />
          </Link>
          <Link
            href="/dashboard/projects"
            className="w-10 h-10 rounded-full bg-amber-500 hover:scale-105 transition-transform flex items-center justify-center text-white btn-press"
            title="Projects"
            aria-label="Projects"
          >
            <FolderKanban className="w-4 h-4" />
          </Link>
          <Link
            href="/dashboard/hackathons"
            className="w-10 h-10 rounded-full bg-rose-500 hover:scale-105 transition-transform flex items-center justify-center text-white btn-press"
            title="Hackathons"
            aria-label="Hackathons"
          >
            <Trophy className="w-4 h-4" />
          </Link>

          <span className="w-px h-6 bg-white/20 mx-1" />

          <button
            onClick={() => {
              setAiPrompt("Plan my afternoon focus block");
              handleAiExecute("Plan my afternoon focus block");
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-semibold text-slate-100 transition-colors btn-press"
          >
            <Mic className="w-4 h-4 text-purple-300" />
            <span>Voice Plan</span>
          </button>
        </div>
      </div>
    </div>
  );
}
