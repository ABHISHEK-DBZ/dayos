"use client";

import { API_BASE, fetchFromApi } from "@/lib/api";
import { useRealtime } from "@/lib/realtime";

import { useState, useEffect } from "react";
import {
  CheckSquare,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  Tag,
  X,
  Check,
  ChevronRight,
  Filter,
} from "lucide-react";

interface TaskItem {
  id: string;
  title: string;
  desc?: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  priority: "High" | "Medium" | "Low";
  tag: string;
  dueDate: string;
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);

  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<"HIGH" | "MEDIUM" | "LOW">("HIGH");
  const [newTaskDesc, setNewTaskDesc] = useState("");

  const loadTasks = () => {
    fetchFromApi<any[]>("/api/v1/tasks")
      .then((data) => {
        if (Array.isArray(data)) {
          const mapped: TaskItem[] = data.map((t: any) => ({
            id: t.id,
            title: t.title,
            desc: t.description || undefined,
            status: t.is_completed
              ? "DONE"
              : t.status === "DONE"
              ? "DONE"
              : t.status === "IN_PROGRESS"
              ? "IN_PROGRESS"
              : "TODO",
            priority:
              t.priority === "HIGH" ? "High" : t.priority === "LOW" ? "Low" : "Medium",
            tag: t.source || "Workspace",
            dueDate: t.due_date
              ? new Date(t.due_date).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "Today",
          }));
          setTasks(mapped);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useRealtime(() => loadTasks());

  const moveStatus = async (id: string, newStatus: "TODO" | "IN_PROGRESS" | "DONE") => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status: newStatus } : t)));
    try {
      await fetch(`${API_BASE}/api/v1/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          is_completed: newStatus === "DONE",
        }),
      });
    } catch {}
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const res = await fetch(API_BASE + "/api/v1/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTaskTitle,
          description: newTaskDesc || null,
          priority: newTaskPriority,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        const mapped: TaskItem = {
          id: created.id,
          title: created.title,
          desc: created.description || undefined,
          status: "TODO",
          priority:
            created.priority === "HIGH"
              ? "High"
              : created.priority === "LOW"
              ? "Low"
              : "Medium",
          tag: "New",
          dueDate: "Today",
        };
        setTasks((prev) => [mapped, ...prev]);
        setNewTaskTitle("");
        setNewTaskDesc("");
        setIsModalOpen(false);
      }
    } catch (err) {
      console.warn("Task creation error", err);
    }
  };

  const columns: Array<{ id: "TODO" | "IN_PROGRESS" | "DONE"; label: string; theme: string }> = [
    { id: "TODO", label: "To Do", theme: "peach" },
    { id: "IN_PROGRESS", label: "In Progress", theme: "lavender" },
    { id: "DONE", label: "Completed", theme: "mint" },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Workforce Execution
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            Tasks & Backlog
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Prioritized tasks with kanban stages, project references, and deadline tracking.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 shadow-sm text-xs font-semibold">
            <button
              onClick={() => setViewMode("kanban")}
              className={`px-3 py-1.5 rounded-xl transition-colors ${
                viewMode === "kanban"
                  ? "bg-charcoal-900 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-charcoal-900"
              }`}
            >
              Kanban
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-1.5 rounded-xl transition-colors ${
                viewMode === "list"
                  ? "bg-charcoal-900 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-charcoal-900"
              }`}
            >
              List View
            </button>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-charcoal-900 text-white hover:bg-charcoal-800 text-xs font-bold shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* 2. Content Display */}
      {viewMode === "kanban" ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {columns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                className="bg-white/70 dark:bg-charcoal-800/80 rounded-3xl p-5 border border-slate-200/70 dark:border-white/10 space-y-3"
              >
                <div className="flex items-center justify-between text-xs font-bold px-1 text-slate-600 dark:text-slate-300">
                  <span>{col.label}</span>
                  <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-charcoal-700 text-slate-700 dark:text-slate-200 flex items-center justify-center text-[10px]">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`p-4 rounded-2xl border transition-all shadow-xs ${
                        col.theme === "peach"
                          ? "bg-[#FFF0EB] border-[#FDD9CE] dark:bg-orange-950/20 dark:border-orange-900/30 text-orange-950 dark:text-orange-100"
                          : col.theme === "lavender"
                          ? "bg-[#F4ECFB] border-[#E7D6F8] dark:bg-purple-950/20 dark:border-purple-800/30 text-purple-950 dark:text-purple-100"
                          : "bg-[#E8F8EE] border-[#C4F0D3] dark:bg-emerald-950/20 dark:border-emerald-800/30 text-emerald-950 dark:text-emerald-100"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span className="px-2 py-0.5 rounded-full bg-white/70 dark:bg-white/10 uppercase tracking-wider">
                          {task.tag}
                        </span>
                        <span>{task.dueDate}</span>
                      </div>

                      <h4 className="font-extrabold text-xs sm:text-sm mt-2">{task.title}</h4>
                      {task.desc && (
                        <p className="text-xs opacity-80 mt-1 line-clamp-2">{task.desc}</p>
                      )}

                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-black/5 dark:border-white/5 text-[11px] font-semibold">
                        <span
                          className={`font-bold ${
                            task.priority === "High"
                              ? "text-rose-600"
                              : task.priority === "Medium"
                              ? "text-amber-600"
                              : "text-slate-500"
                          }`}
                        >
                          {task.priority} Priority
                        </span>

                        <div className="flex items-center gap-1">
                          {col.id !== "TODO" && (
                            <button
                              onClick={() => moveStatus(task.id, "TODO")}
                              className="px-2 py-0.5 rounded-md bg-white/60 hover:bg-white text-[10px] font-bold"
                            >
                              ← Todo
                            </button>
                          )}
                          {col.id !== "IN_PROGRESS" && (
                            <button
                              onClick={() => moveStatus(task.id, "IN_PROGRESS")}
                              className="px-2 py-0.5 rounded-md bg-white/60 hover:bg-white text-[10px] font-bold"
                            >
                              Start
                            </button>
                          )}
                          {col.id !== "DONE" && (
                            <button
                              onClick={() => moveStatus(task.id, "DONE")}
                              className="px-2 py-0.5 rounded-md bg-white/60 hover:bg-white text-[10px] font-bold"
                            >
                              Complete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {colTasks.length === 0 && (
                    <p className="text-[11px] text-slate-400 px-1 py-2">
                      No tasks in this stage yet.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm divide-y divide-slate-100 dark:divide-white/5">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="py-3.5 flex items-center justify-between gap-4 first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    moveStatus(task.id, task.status === "DONE" ? "TODO" : "DONE")
                  }
                  className={`w-5 h-5 rounded-lg flex items-center justify-center transition-colors ${
                    task.status === "DONE"
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-300 dark:border-slate-600 hover:border-emerald-600"
                  }`}
                >
                  {task.status === "DONE" && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </button>

                <div>
                  <h4
                    className={`text-xs sm:text-sm font-semibold ${
                      task.status === "DONE" ? "line-through text-slate-400" : ""
                    }`}
                  >
                    {task.title}
                  </h4>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                    <span>{task.tag}</span>
                    <span>•</span>
                    <span>{task.dueDate}</span>
                  </div>
                </div>
              </div>

              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  task.priority === "High"
                    ? "bg-rose-50 text-rose-700"
                    : task.priority === "Medium"
                    ? "bg-amber-50 text-amber-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {task.priority}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Create Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-charcoal-800 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-white/10 shadow-floating space-y-4 animate-fade-in">
            <h3 className="font-bold text-lg text-[var(--text-primary)]">Add New Task</h3>

            <form onSubmit={handleCreateTask} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500">Title</label>
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Task title..."
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-charcoal-700 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Description</label>
                <textarea
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="Additional context or deliverables..."
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-charcoal-700 text-xs h-20"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Priority</label>
                <select
                  value={newTaskPriority}
                  onChange={(e: any) => setNewTaskPriority(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-charcoal-700 text-xs"
                >
                  <option value="HIGH">High Priority</option>
                  <option value="MEDIUM">Medium Priority</option>
                  <option value="LOW">Low Priority</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-charcoal-900 text-white hover:bg-charcoal-800"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
