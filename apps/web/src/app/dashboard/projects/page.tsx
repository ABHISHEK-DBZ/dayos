"use client";

import { API_BASE, fetchFromApi } from "@/lib/api";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FolderKanban,
  Plus,
  Clock,
  CheckCircle2,
  Calendar,
  Users,
  Layers,
  ChevronRight,
  MoreVertical,
  Check,
  Sparkles,
  ArrowRight,
  MessageSquare,
  BarChart3,
} from "lucide-react";

interface Milestone {
  id: string;
  name: string;
  phase: string;
  startDate: string;
  duration: string;
  theme: "peach" | "mint" | "lavender" | "blue" | "yellow";
  assignee: string;
}

export default function ProjectsPage() {
  const [activeTab, setActiveTab] = useState<"timeline" | "kanban" | "tasks">("timeline");
  const [selectedProjectId, setSelectedProjectId] = useState("");

  const [projects, setProjects] = useState<
    {
      id: string;
      title: string;
      category: string;
      description: string;
      progress: number;
      tasks: number;
      completed: number;
      deadline: string;
      theme: "lavender" | "blue" | "peach" | "mint";
    }[]
  >([]);

  const [milestones, setMilestones] = useState<Milestone[]>([]);

  // Fetch real projects from API
  useEffect(() => {
    fetchFromApi<any[]>("/api/v1/projects")
      .then((data) => {
        if (Array.isArray(data)) {
          const themes: ("lavender" | "blue" | "peach" | "mint")[] = [
            "lavender",
            "blue",
            "peach",
            "mint",
          ];
          const mapped = data.map((p: any, idx: number) => ({
            id: p.id,
            title: p.title,
            category: p.category || "PROJECT",
            description: p.description || "Active sprint",
            progress: p.progress_percent ?? 0,
            tasks: p.task_count ?? 0,
            completed: p.completed_task_count ?? 0,
            deadline: p.deadline
              ? new Date(p.deadline).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })
              : "Upcoming",
            theme: themes[idx % themes.length],
          }));
          setProjects(mapped);
          if (mapped.length > 0) setSelectedProjectId((prev) => prev || mapped[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const activeProject = projects.find((p) => p.id === selectedProjectId) || projects[0];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* 1. Header & Project Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Workspace Projects
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            {activeProject?.title ?? "Workspace Projects"}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            {activeProject?.description ?? "No projects yet. Add a project to track timelines, tasks, and milestones."}
          </p>
        </div>

        {/* View Switcher Tabs (Inspired by Reference 3: Overview, Tasks, Calendar, Team) */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 shadow-sm text-xs font-semibold">
          {(["timeline", "kanban", "tasks"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 rounded-xl capitalize transition-colors ${
                activeTab === tab
                  ? "bg-charcoal-900 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-charcoal-900"
              }`}
            >
              {tab === "timeline" ? "Project Timeline" : tab === "kanban" ? "Kanban Board" : "Tasks & Notes"}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Project Selector Pills Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {projects.map((proj) => {
          const isSelected = proj.id === activeProject?.id;
          return (
            <div
              key={proj.id}
              onClick={() => setSelectedProjectId(proj.id)}
              className={`p-4 rounded-3xl border transition-all cursor-pointer ${
                isSelected
                  ? "bg-white dark:bg-charcoal-800 border-charcoal-900 dark:border-white/30 shadow-sm ring-1 ring-charcoal-900/10"
                  : "bg-white/60 dark:bg-charcoal-800/60 border-slate-200/70 dark:border-white/10 hover:bg-white"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>{proj.category}</span>
                <span>{proj.progress}%</span>
              </div>
              <h3 className="font-extrabold text-sm sm:text-base text-[var(--text-primary)] mt-1.5 truncate">
                {proj.title}
              </h3>
              <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-charcoal-700 mt-3 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    proj.theme === "lavender"
                      ? "bg-purple-600"
                      : proj.theme === "mint"
                      ? "bg-emerald-600"
                      : proj.theme === "peach"
                      ? "bg-orange-500"
                      : "bg-sky-600"
                  }`}
                  style={{ width: `${proj.progress}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Main Workspace Display depending on tab */}
      {activeTab === "timeline" && (
        <div className="space-y-6">
          {/* Project Timeline Card (Inspired by Reference 3 "Project timeline" chart) */}
          <div className="bg-white dark:bg-charcoal-800 rounded-3xl p-6 sm:p-8 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-lg text-[var(--text-primary)]">
                  Project Timeline & Sprints
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Chronological progression across sprint milestones
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-400">Dates: Nov 01 - Nov 30</span>
              </div>
            </div>

            {/* Horizontal Milestone Timeline Pastel Blocks (Reference 3 exact style) */}
            <div className="space-y-3 pt-2">
              {milestones.map((ms, idx) => (
                <div
                  key={ms.id}
                  className={`p-4 rounded-2xl border transition-transform hover:-translate-y-0.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    ms.theme === "peach"
                      ? "bg-[#FFF0EB] border-[#FDD9CE] dark:bg-orange-950/20 dark:border-orange-900/30 text-orange-950 dark:text-orange-100"
                      : ms.theme === "mint"
                      ? "bg-[#E8F8EE] border-[#C4F0D3] dark:bg-emerald-950/20 dark:border-emerald-800/30 text-emerald-950 dark:text-emerald-100"
                      : ms.theme === "lavender"
                      ? "bg-[#F4ECFB] border-[#E7D6F8] dark:bg-purple-950/20 dark:border-purple-800/30 text-purple-950 dark:text-purple-100"
                      : ms.theme === "blue"
                      ? "bg-[#EBF5FE] border-[#CEE7FE] dark:bg-sky-950/20 dark:border-sky-800/30 text-sky-950 dark:text-sky-100"
                      : "bg-[#FEF9E7] border-[#FDECB5] dark:bg-amber-950/20 dark:border-amber-800/30 text-amber-950 dark:text-amber-100"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-white/80 dark:bg-charcoal-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                        {ms.phase}
                      </div>
                      <h4 className="font-bold text-sm">{ms.name}</h4>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-medium">
                    <span className="px-2.5 py-1 rounded-full bg-white/70 dark:bg-white/10">
                      Starts {ms.startDate} • {ms.duration}
                    </span>
                    <div className="flex items-center gap-1.5 font-semibold">
                      <span className="w-5 h-5 rounded-full bg-charcoal-800 text-white flex items-center justify-center text-[10px]">
                        {ms.assignee[0]}
                      </span>
                      <span>{ms.assignee}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Secondary Row: Workload bars & Team Chat snippet (Inspired by Reference 3 right panels) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Workload Distribution Card (5 cols) */}
            <div className="md:col-span-5 bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4">
              <h3 className="font-bold text-base text-[var(--text-primary)]">
                Team Workload
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">Workload balance for this week</p>

              {/* Vertical pill workload indicators */}
              <div className="flex items-end justify-between gap-4 h-36 px-4 pt-4">
                {[
                  { name: "Abhishek", height: "85%", fill: "bg-purple-600" },
                  { name: "Priya", height: "60%", fill: "bg-emerald-500" },
                  { name: "Rohan", height: "90%", fill: "bg-sky-500" },
                  { name: "Aman", height: "45%", fill: "bg-amber-500" },
                ].map((user) => (
                  <div key={user.name} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full bg-slate-100 dark:bg-charcoal-700 rounded-full h-24 flex items-end overflow-hidden p-0.5">
                      <div
                        className={`w-full ${user.fill} rounded-full`}
                        style={{ height: user.height }}
                      />
                    </div>
                    <div className="w-6 h-6 rounded-full bg-slate-700 text-white flex items-center justify-center text-[10px] font-bold">
                      {user.name[0]}
                    </div>
                    <span className="text-[10px] font-medium text-slate-400">{user.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Team Chat & Recent Activity (7 cols) */}
            <div className="md:col-span-7 bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-[var(--text-primary)]">
                  Sprint Discussions & Activity
                </h3>
                <span className="text-xs text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full">
                  Live
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-charcoal-750">
                  <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                    R
                  </div>
                  <div className="text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[var(--text-primary)]">Rohan</span>
                      <span className="text-[10px] text-slate-400">19:15</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                      Completed the API auth connector. Ready for testing the multi-agent dispatcher!
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/30">
                  <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-bold shrink-0">
                    A
                  </div>
                  <div className="text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-purple-950 dark:text-purple-100">Abhishek</span>
                      <span className="text-[10px] text-purple-500">19:18</span>
                    </div>
                    <p className="text-purple-900 dark:text-purple-200 mt-0.5 font-medium">
                      Great work. The executive dashboard redesign is live in light mode with pastel containers.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Kanban Board View */}
      {activeTab === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Backlog Column */}
          <div className="bg-slate-50 dark:bg-charcoal-800/80 rounded-3xl p-5 border border-slate-200/80 dark:border-white/10 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Backlog</span>
              <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-charcoal-700">3</span>
            </div>

            <div className="bg-white dark:bg-charcoal-700 p-4 rounded-2xl border border-slate-200/70 dark:border-white/10 shadow-xs space-y-2">
              <span className="text-[10px] font-bold text-sky-600 bg-sky-50 dark:bg-sky-950/40 px-2 py-0.5 rounded-full">
                Spec
              </span>
              <h4 className="text-xs font-bold text-[var(--text-primary)]">
                Implement Redis caching layer
              </h4>
              <p className="text-[11px] text-slate-400">Optimize repeated agent prompt queries</p>
            </div>
          </div>

          {/* In Progress Column */}
          <div className="bg-purple-50/50 dark:bg-purple-950/20 rounded-3xl p-5 border border-purple-200/60 dark:border-purple-900/30 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-purple-800 dark:text-purple-300">
              <span>In Progress</span>
              <span className="px-2 py-0.5 rounded-full bg-purple-200 dark:bg-purple-900/60">4</span>
            </div>

            <div className="bg-white dark:bg-charcoal-700 p-4 rounded-2xl border border-purple-200/70 dark:border-white/10 shadow-xs space-y-2">
              <span className="text-[10px] font-bold text-purple-600 bg-purple-50 dark:bg-purple-950/40 px-2 py-0.5 rounded-full">
                Core
              </span>
              <h4 className="text-xs font-bold text-[var(--text-primary)]">
                Light & Dark Executive Theme
              </h4>
              <p className="text-[11px] text-slate-400">Pastel containers & charcoal navigation</p>
            </div>
          </div>

          {/* Completed Column */}
          <div className="bg-emerald-50/50 dark:bg-emerald-950/20 rounded-3xl p-5 border border-emerald-200/60 dark:border-emerald-800/30 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <span>Completed</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-200 dark:bg-emerald-900/60">6</span>
            </div>

            <div className="bg-white dark:bg-charcoal-700 p-4 rounded-2xl border border-emerald-200/70 dark:border-white/10 shadow-xs space-y-2">
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                Backend
              </span>
              <h4 className="text-xs font-bold text-[var(--text-primary)]">
                FastAPI Database Migrations
              </h4>
              <p className="text-[11px] text-slate-400">SQLite persistence for tasks, finance & khata</p>
            </div>
          </div>
        </div>
      )}

      {/* Tasks & Notes Tab */}
      {activeTab === "tasks" && (
        <div className="bg-white dark:bg-charcoal-800 rounded-3xl p-6 sm:p-8 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4">
          <h3 className="font-extrabold text-base text-[var(--text-primary)]">
            Milestone Deliverables Checklist
          </h3>
          <div className="space-y-2.5">
            {[
              "Build user interface with pastel mint, lavender, and sky cards",
              "Connect real database APIs for accounts, transactions & khata",
              "Implement interactive voice bar and command suggestions",
              "Audit mobile and tablet responsive layouts",
            ].map((taskText, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-200/70 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-charcoal-700 transition-colors"
              >
                <div className="w-5 h-5 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {taskText}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
