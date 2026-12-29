"use client";

import { useEffect, useState } from "react";
import { Trophy, Clock, CheckCircle2, Circle, Plus, Sparkles, Trash2 } from "lucide-react";
import { fetchFromApi } from "@/lib/api";
import { SlideStepModal } from "@/components/SlideStepModal";

interface Project {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  deadline?: string | null;
  progress_percent: number;
  task_count: number;
  completed_task_count: number;
}

interface Task {
  id: string;
  title: string;
  project_id?: string | null;
  status: string;
  is_completed: boolean;
  priority: string;
}

const countdown = (deadline?: string | null) => {
  if (!deadline) return "No deadline";
  const d = new Date(deadline);
  const ms = d.getTime() - Date.now();
  if (ms <= 0) {
    return `Ended (${d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })})`;
  }
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  return days > 0 ? `${days}d ${hours}h left` : `${hours}h left`;
};

export default function HackathonsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddSprint, setShowAddSprint] = useState(false);
  const [deliverableProject, setDeliverableProject] = useState<Project | null>(null);

  const load = () => {
    setLoading(true);
    Promise.all([
      fetchFromApi<Project[]>("/api/v1/projects?category=HACKATHON"),
      fetchFromApi<Task[]>("/api/v1/tasks"),
    ])
      .then(([p, t]) => {
        setProjects(Array.isArray(p) ? p : []);
        setTasks(Array.isArray(t) ? t : []);
      })
      .catch(() => {
        setProjects([]);
        setTasks([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (task: Task) => {
    const nextDone = !task.is_completed;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id
          ? { ...t, is_completed: nextDone, status: nextDone ? "DONE" : "TODO" }
          : t
      )
    );
    await fetchFromApi(`/api/v1/tasks/${task.id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: nextDone ? "DONE" : "TODO" }),
    });
    load();
  };

  const addSprint = () => setShowAddSprint(true);
  const addDeliverable = (project: Project) => setDeliverableProject(project);
  const deleteSprint = async (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    await fetchFromApi(`/api/v1/projects/${id}`, { method: "DELETE" }).catch(() => {});
    load();
  };

  const active = projects[0];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      <SlideStepModal
        open={showAddSprint}
        onClose={() => setShowAddSprint(false)}
        title="Add Hackathon Sprint"
        subtitle="URL Auto-Fetch & Setup"
        submitLabel="Create Sprint"
        steps={[
          {
            key: "url",
            label: "Hackathon Link (optional — paste URL to auto-fetch details)",
            type: "url",
            placeholder: "https://devpost.com/... or https://unstop.com/...",
            actionButton: {
              label: "Fetch Details from URL",
              onClick: async (vals, setVals) => {
                if (!vals.url?.trim()) throw new Error("Paste a hackathon URL first.");
                const info = await fetchFromApi<any>("/api/v1/projects/fetch-hackathon-url", {
                  method: "POST",
                  body: JSON.stringify({ url: vals.url.trim() }),
                });
                setVals((p) => ({
                  ...p,
                  title: info.title || p.title || "",
                  description: info.description || p.description || "",
                  deadline_iso: info.deadline_iso || "",
                  days: String(info.suggested_days ?? 7),
                }));
              },
            },
          },
          { key: "title", label: "Sprint / Hackathon Name", placeholder: "e.g. Flip The Switch AI Hackathon", required: true },
          { key: "days", label: "Deadline (days from today, negative if already ended)", type: "number", defaultValue: "7", placeholder: "7" },
          { key: "description", label: "Short Description (optional)", type: "textarea", placeholder: "Tracks, prize pool, submission goals..." },
        ]}
        onSubmit={async (v) => {
          const days = Number(v.days ?? "7");
          const deadline = v.deadline_iso
            ? v.deadline_iso
            : Number.isFinite(days)
            ? new Date(Date.now() + days * 86_400_000).toISOString()
            : undefined;
          await fetchFromApi("/api/v1/projects", {
            method: "POST",
            body: JSON.stringify({
              title: v.title,
              description: v.description || (v.url ? `Source: ${v.url}` : undefined),
              category: "HACKATHON",
              deadline,
            }),
          });
          load();
        }}
      />

      <SlideStepModal
        open={Boolean(deliverableProject)}
        onClose={() => setDeliverableProject(null)}
        title={`Add Deliverable • ${deliverableProject?.title || ""}`}
        subtitle="Checklist"
        submitLabel="Add Deliverable"
        steps={[
          { key: "title", label: "Deliverable / Checklist Item", placeholder: "e.g. Deploy demo + record 2-min video", required: true },
        ]}
        onSubmit={async (v) => {
          if (!deliverableProject) return;
          await fetchFromApi("/api/v1/tasks", {
            method: "POST",
            body: JSON.stringify({ title: v.title, project_id: deliverableProject.id, priority: "HIGH" }),
          });
          load();
        }}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Competitions & Innovation Sprints
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            Hackathon Command Center
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Sprint deliverables, countdown timers, and submission checklists.
          </p>
        </div>

        <button
          onClick={addSprint}
          className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-charcoal-900 text-white hover:bg-charcoal-800 text-xs font-bold shadow-sm transition-colors self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Sprint</span>
        </button>
      </div>

      {loading ? (
        <div className="text-sm text-slate-400">Loading sprints...</div>
      ) : !active ? (
        <div className="text-sm text-slate-400">No hackathon sprints yet. Add one to get started.</div>
      ) : (
        <>
          <div className="p-6 sm:p-8 rounded-3xl bg-[#FFF0EB] dark:bg-orange-950/20 border border-[#FDD9CE] dark:border-orange-900/30 text-orange-950 dark:text-orange-100 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-orange-200 dark:border-orange-900/40">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-200/80 dark:bg-orange-900/50 text-orange-800 dark:text-orange-300">
                  {active.status} Sprint
                </span>
                <h2 className="text-2xl font-extrabold mt-2">{active.title}</h2>
              </div>

              <div className="flex items-start sm:items-center gap-3">
                <div className="text-left sm:text-right">
                  <span className="text-[11px] font-semibold opacity-75">Final Cutoff</span>
                  <span className="text-base font-bold flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-4 h-4 text-orange-600" />
                    <span>{countdown(active.deadline)}</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => deleteSprint(active.id)}
                  aria-label="Delete sprint"
                  title="Delete sprint"
                  className="p-2 rounded-xl bg-white/70 dark:bg-black/20 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider opacity-75">
                  Submission Deliverables Checklist
                </span>
                <button
                  onClick={() => addDeliverable(active)}
                  className="text-xs font-bold underline flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add item
                </button>
              </div>

              <div className="space-y-2">
                {tasks.filter((t) => t.project_id === active.id).length === 0 ? (
                  <p className="text-xs opacity-75">No deliverables yet.</p>
                ) : (
                  tasks
                    .filter((t) => t.project_id === active.id)
                    .map((task) => (
                      <button
                        key={task.id}
                        onClick={() => toggle(task)}
                        className="w-full flex items-center gap-3 p-3 rounded-2xl bg-white/70 dark:bg-black/20 text-left text-xs font-semibold"
                      >
                        {task.is_completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-orange-500 shrink-0" />
                        )}
                        <span className={task.is_completed ? "line-through opacity-60" : ""}>
                          {task.title}
                        </span>
                      </button>
                    ))
                )}
              </div>
            </div>

            <div className="pt-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Overall progress</span>
                <span>{active.progress_percent}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/70 dark:bg-black/20 mt-2 overflow-hidden">
                <div
                  className="h-full bg-orange-500"
                  style={{ width: `${active.progress_percent}%` }}
                />
              </div>
            </div>
          </div>

          {projects.length > 1 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                All Sprints
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.slice(1).map((project) => (
                  <div
                    key={project.id}
                    className="p-5 rounded-3xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 shadow-sm flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Trophy className="w-3.5 h-3.5 text-orange-500" />
                        <h4 className="text-sm font-bold text-[var(--text-primary)]">{project.title}</h4>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        {project.completed_task_count}/{project.task_count} done · {countdown(project.deadline)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[var(--text-primary)]">{project.progress_percent}%</span>
                      <button
                        type="button"
                        onClick={() => deleteSprint(project.id)}
                        aria-label="Delete sprint"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="p-5 rounded-3xl bg-[#F4ECFB] dark:bg-purple-950/20 border border-[#E7D6F8] dark:border-purple-800/30 flex items-center gap-3 text-xs font-semibold text-purple-950 dark:text-purple-100">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Ask the AI Executive to draft your submission summary or pitch outline.</span>
          </div>
        </>
      )}
    </div>
  );
}
