"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Clock,
  CheckSquare,
  Plus,
  MapPin,
  User,
  Trash2,
} from "lucide-react";
import { API_BASE, fetchFromApi } from "@/lib/api";
import { SlideStepModal } from "@/components/SlideStepModal";
import { DocPreviewModal } from "@/components/DocPreviewModal";

interface Course {
  id: string;
  code: string;
  name: string;
  faculty?: string | null;
  room?: string | null;
  timing?: string | null;
  attendance_percent: number;
  assignments_pending: number;
}

const themes = [
  "bg-[#E8F8EE] border-[#C4F0D3] dark:bg-emerald-950/20 dark:border-emerald-800/30 text-emerald-950 dark:text-emerald-100",
  "bg-[#F4ECFB] border-[#E7D6F8] dark:bg-purple-950/20 dark:border-purple-800/30 text-purple-950 dark:text-purple-100",
  "bg-[#EBF5FE] border-[#CEE7FE] dark:bg-sky-950/20 dark:border-sky-800/30 text-sky-950 dark:text-sky-100",
];

export default function CollegePage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [docs, setDocs] = useState<
    Array<{ id: string; title: string; category: string; doc_type: string; summary?: string | null; url?: string | null }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [modalMode, setModalMode] = useState<"course" | "upload" | "note" | null>(null);
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState("");

  const load = () => {
    setLoading(true);
    Promise.all([
      fetchFromApi<Course[]>("/api/v1/academic/courses").catch(() => []),
      fetchFromApi<any[]>("/api/v1/documents").catch(() => []),
    ])
      .then(([courseData, docData]) => {
        setCourses(Array.isArray(courseData) ? courseData : []);
        setDocs(
          Array.isArray(docData)
            ? docData.filter((d) => d.category === "COLLEGE" || (d.doc_type || "").toLowerCase().includes("notion"))
            : []
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const avgAttendance = courses.length
    ? Math.round(courses.reduce((sum, c) => sum + c.attendance_percent, 0) / courses.length)
    : 0;
  const pending = courses.reduce((sum, c) => sum + c.assignments_pending, 0);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Academics & Semester 5
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            College & Timetable
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            B.Tech Computer Science · Attendance, lecture halls, and lab assignments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={async () => {
              setStatusMsg("");
              try {
                const res = await fetchFromApi<any>("/api/integrations/notion/sync", { method: "POST" });
                setStatusMsg(`Synced ${res.synced ?? 0} Notion docs.`);
                load();
              } catch (err: any) {
                setStatusMsg(err?.message || "Connect Notion in Integrations to sync Notion docs.");
              }
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200 dark:border-white/10 text-xs font-bold text-[var(--text-primary)] shadow-sm"
          >
            <span>Sync Notion Docs</span>
          </button>
          <button
            onClick={() => setModalMode("note")}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200 dark:border-white/10 text-xs font-bold text-[var(--text-primary)] shadow-sm"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Add Academic Note</span>
          </button>
          <button
            onClick={() => setModalMode("upload")}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Upload PDF / Doc</span>
          </button>
          <button
            onClick={() => setModalMode("course")}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-charcoal-900 text-white hover:bg-charcoal-800 text-xs font-bold shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Course</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          {statusMsg}
        </div>
      )}

      <SlideStepModal
        open={modalMode === "upload"}
        onClose={() => setModalMode(null)}
        title="Analyze & Add Course from PDF / Doc"
        subtitle="College AI"
        submitLabel="Analyze & Import"
        steps={[
          { key: "file", label: "Upload Syllabus or Lecture PDF / DOCX / TXT", type: "file", accept: ".pdf,.docx,.doc,.txt,.md", required: true },
          { key: "course_name", label: "Course Name (optional — auto-detected if blank)", placeholder: "e.g. Operating Systems" },
          { key: "course_code", label: "Course Code (optional — auto-detected if blank)", placeholder: "e.g. CS502" },
        ]}
        onSubmit={async (values, files) => {
          const f = files.file;
          if (!f) return;
          const form = new FormData();
          form.append("file", f);
          if (values.course_name) form.append("course_name", values.course_name);
          if (values.course_code) form.append("course_code", values.course_code);
          const token = typeof window !== "undefined" ? window.sessionStorage.getItem("dayos_access_token") : null;
          const res = await fetch(`${API_BASE}/api/v1/academic/courses/analyze-upload`, {
            method: "POST",
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            body: form,
          });
          if (!res.ok) throw new Error("Could not analyze uploaded document.");
          const out = await res.json();
          setStatusMsg(`Imported ${out.course?.code} • ${out.course?.name} (${(out.extracted_topics || []).length} structured topics saved to Documents).`);
          load();
        }}
      />

      <SlideStepModal
        open={modalMode === "course"}
        onClose={() => setModalMode(null)}
        title="Add New Course"
        subtitle="College"
        submitLabel="Save Course"
        steps={[
          { key: "name", label: "Course Name", placeholder: "e.g. Database Management Systems", required: true },
          { key: "code", label: "Course Code", defaultValue: "CS501", placeholder: "CS501", required: true },
          { key: "faculty", label: "Faculty Name (optional)", placeholder: "Dr. Sharma" },
          { key: "room", label: "Room / Hall (optional)", placeholder: "Room 204" },
          { key: "timing", label: "Schedule Timing (optional)", placeholder: "Mon, Wed • 9:00 AM" },
        ]}
        onSubmit={async (v) => {
          await fetchFromApi("/api/v1/academic/courses", {
            method: "POST",
            body: JSON.stringify({
              name: v.name,
              code: v.code || "CS501",
              faculty: v.faculty || undefined,
              room: v.room || undefined,
              timing: v.timing || undefined,
            }),
          });
          load();
        }}
      />

      <SlideStepModal
        open={modalMode === "note"}
        onClose={() => setModalMode(null)}
        title="Add Academic Note"
        subtitle="Documents"
        submitLabel="Save Note"
        steps={[
          { key: "title", label: "Note Title", placeholder: "e.g. OS Unit 3 Memory Paging", required: true },
          { key: "doc_type", label: "Format", type: "select", defaultValue: "Markdown / LaTeX", options: [{ label: "Markdown / LaTeX", value: "Markdown / LaTeX" }, { label: "PDF Document", value: "PDF Document" }, { label: "Lecture Summary", value: "Lecture Summary" }] },
          { key: "url", label: "File or Reference Link (optional)", type: "url", placeholder: "https://..." },
        ]}
        onSubmit={async (v) => {
          await fetchFromApi("/api/v1/documents", {
            method: "POST",
            body: JSON.stringify({
              title: v.title,
              category: "COLLEGE",
              doc_type: v.doc_type || "Markdown / LaTeX",
              url: v.url || undefined,
            }),
          });
          setStatusMsg(`Saved academic note "${v.title}" to Documents.`);
        }}
      />

      <div className="grid grid-cols-3 gap-4 max-w-xl">
        <div className="bg-[#E8F8EE] dark:bg-emerald-950/20 border border-[#C4F0D3] dark:border-emerald-800/30 rounded-3xl p-4 text-center">
          <div className="text-2xl font-black text-emerald-900 dark:text-emerald-200">{avgAttendance}%</div>
          <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            Average Attendance
          </div>
        </div>

        <div className="bg-[#FFF0EB] dark:bg-orange-950/20 border border-[#FDD9CE] dark:border-orange-900/30 rounded-3xl p-4 text-center">
          <div className="text-2xl font-black text-orange-900 dark:text-orange-200">{pending}</div>
          <div className="text-[11px] font-semibold text-orange-700 dark:text-orange-300">
            Assignments Due
          </div>
        </div>

        <div className="bg-[#EBF5FE] dark:bg-sky-950/20 border border-[#CEE7FE] dark:border-sky-800/30 rounded-3xl p-4 text-center">
          <div className="text-2xl font-black text-sky-900 dark:text-sky-200">{courses.length}</div>
          <div className="text-[11px] font-semibold text-sky-700 dark:text-sky-300">
            Active Courses
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-slate-400">Loading courses...</div>
      ) : courses.length === 0 ? (
        <div className="text-sm text-slate-400">No courses yet. Add one to get started.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {courses.map((c, idx) => (
            <div
              key={c.id}
              className={`p-6 rounded-3xl border transition-all hover:-translate-y-1 flex flex-col justify-between ${themes[idx % themes.length]}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/70 dark:bg-white/10">
                    {c.code}
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80 dark:bg-charcoal-800">
                    {c.attendance_percent}% Attendance
                  </span>
                </div>

                <h3 className="font-extrabold text-lg mt-3 leading-snug">{c.name}</h3>

                <div className="space-y-1.5 mt-3 text-xs opacity-85">
                  {c.faculty && (
                    <div className="flex items-center gap-1.5 font-medium">
                      <User className="w-3.5 h-3.5" />
                      <span>{c.faculty}</span>
                    </div>
                  )}
                  {c.room && (
                    <div className="flex items-center gap-1.5 font-medium">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{c.room}</span>
                    </div>
                  )}
                  {c.timing && (
                    <div className="flex items-center gap-1.5 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{c.timing}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-1.5">
                  <CheckSquare className="w-3.5 h-3.5" />
                  {c.assignments_pending} assignment{c.assignments_pending === 1 ? "" : "s"} pending
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    setCourses((prev) => prev.filter((item) => item.id !== c.id));
                    await fetchFromApi(`/api/v1/academic/courses/${c.id}`, { method: "DELETE" }).catch(() => {});
                    load();
                  }}
                  aria-label="Delete course"
                  className="p-1.5 rounded-lg opacity-60 hover:opacity-100 hover:text-rose-600 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* College Notes & Notion Docs Section */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
              College Notes & Notion Docs
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Synced Notion pages, uploaded PDF/DOCX analyses, and lecture notes.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-400">{docs.length} docs</span>
        </div>

        {docs.length === 0 ? (
          <div className="p-6 rounded-3xl border border-dashed border-slate-200 dark:border-white/10 text-xs text-slate-400">
            No college notes or Notion docs yet. Upload a PDF/Doc or click Sync Notion Docs.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {docs.map((doc) => (
              <div
                key={doc.id}
                className="p-5 rounded-3xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                    {doc.doc_type}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400">{doc.category}</span>
                </div>
                <h3 className="font-bold text-sm text-[var(--text-primary)]">{doc.title}</h3>
                {doc.summary && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 whitespace-pre-line">
                    {doc.summary}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewDocId(doc.id)}
                  className="inline-block text-xs font-bold text-emerald-600 hover:underline pt-1"
                >
                  Preview Doc →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <DocPreviewModal docId={previewDocId} onClose={() => setPreviewDocId(null)} />
    </div>
  );
}
