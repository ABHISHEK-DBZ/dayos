"use client";

import { useEffect, useState } from "react";
import { FileText, Plus, Search, ExternalLink, Trash2 } from "lucide-react";
import { fetchFromApi } from "@/lib/api";
import { SlideStepModal } from "@/components/SlideStepModal";
import { DocPreviewModal } from "@/components/DocPreviewModal";

interface Doc {
  id: string;
  title: string;
  category: string;
  doc_type: string;
  size_label: string;
  url?: string | null;
  updated_at: string;
}

const themeFor = (category: string) =>
  category === "HACKATHON"
    ? "peach"
    : category === "COLLEGE"
    ? "mint"
    : category === "STARTUP"
    ? "lavender"
    : "blue";

export default function DocumentsPage() {
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetchFromApi<Doc[]>("/api/v1/documents")
      .then((data) => setDocs(Array.isArray(data) ? data : []))
      .catch(() => setDocs([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const upload = () => setShowUpload(true);

  const remove = async (id: string) => {
    setDocs((prev) => prev.filter((d) => d.id !== id));
    await fetchFromApi(`/api/v1/documents/${id}`, { method: "DELETE" }).catch(() => {});
    load();
  };

  const filtered = docs.filter((d) => {
    const matchFilter = filter === "ALL" || d.category === filter;
    const matchSearch =
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.category.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      <SlideStepModal
        open={showUpload}
        onClose={() => setShowUpload(false)}
        title="Add Document or RFC"
        subtitle="Knowledge Vault"
        submitLabel="Save Document"
        steps={[
          { key: "title", label: "Document Title", placeholder: "e.g. System Architecture RFC", required: true },
          {
            key: "category",
            label: "Category",
            type: "select",
            defaultValue: "COLLEGE",
            options: [
              { label: "College", value: "COLLEGE" },
              { label: "Startup", value: "STARTUP" },
              { label: "Hackathon", value: "HACKATHON" },
              { label: "Personal", value: "PERSONAL" },
            ],
          },
          { key: "doc_type", label: "Document Type", defaultValue: "PDF Document", placeholder: "PDF Document / Markdown" },
          { key: "url", label: "Link to File (optional)", type: "url", placeholder: "https://..." },
        ]}
        onSubmit={async (v) => {
          await fetchFromApi("/api/v1/documents", {
            method: "POST",
            body: JSON.stringify({
              title: v.title,
              category: (v.category || "COLLEGE").toUpperCase(),
              doc_type: v.doc_type || "PDF Document",
              url: v.url || undefined,
            }),
          });
          load();
        }}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Knowledge Vault
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            Documents & RFCs
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            College study materials, startup architectural RFCs, and hackathon decks.
          </p>
        </div>

        <button
          onClick={upload}
          className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-charcoal-900 text-white hover:bg-charcoal-800 text-xs font-bold shadow-sm transition-colors self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Upload Document</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search documents, notes, RFCs..."
            className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200 dark:border-white/10 text-xs text-[var(--text-primary)]"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 shadow-sm text-xs font-semibold self-stretch sm:self-auto">
          {["ALL", "COLLEGE", "STARTUP", "HACKATHON"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-xl capitalize transition-colors ${
                filter === tab
                  ? "bg-charcoal-900 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-charcoal-900"
              }`}
            >
              {tab.toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-sm text-slate-400">Loading documents...</div>
      ) : filtered.length === 0 ? (
        <div className="p-8 text-sm text-slate-400">No documents found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((doc) => {
            const theme = themeFor(doc.category);
            return (
              <div
                key={doc.id}
                className={`p-6 rounded-3xl border transition-all hover:-translate-y-1 flex flex-col justify-between ${
                  theme === "peach"
                    ? "bg-[#FFF0EB] border-[#FDD9CE] dark:bg-orange-950/20 dark:border-orange-900/30 text-orange-950 dark:text-orange-100"
                    : theme === "mint"
                    ? "bg-[#E8F8EE] border-[#C4F0D3] dark:bg-emerald-950/20 dark:border-emerald-800/30 text-emerald-950 dark:text-emerald-100"
                    : theme === "lavender"
                    ? "bg-[#F4ECFB] border-[#E7D6F8] dark:bg-purple-950/20 dark:border-purple-800/30 text-purple-950 dark:text-purple-100"
                    : "bg-[#EBF5FE] border-[#CEE7FE] dark:bg-sky-950/20 dark:border-sky-800/30 text-sky-950 dark:text-sky-100"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/70 dark:bg-white/10">
                      {doc.category}
                    </span>
                    <span className="text-xs font-semibold opacity-75">{doc.size_label}</span>
                  </div>

                  <div className="w-10 h-10 rounded-2xl bg-white/80 dark:bg-charcoal-800 flex items-center justify-center my-4 shadow-xs">
                    <FileText className="w-5 h-5 text-current" />
                  </div>

                  <h3 className="font-extrabold text-base leading-snug">{doc.title}</h3>
                  <p className="text-xs opacity-80 mt-1">{doc.doc_type}</p>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold pt-6 mt-6 border-t border-black/5 dark:border-white/5">
                  <span className="opacity-75">
                    Updated {new Date(doc.updated_at).toLocaleDateString([], { month: "short", day: "numeric" })}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPreviewDocId(doc.id)}
                      className="flex items-center gap-1 font-bold hover:underline"
                    >
                      <span>Preview</span>
                    </button>
                    <button onClick={() => remove(doc.id)} className="opacity-70 hover:opacity-100" title="Delete">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <DocPreviewModal docId={previewDocId} onClose={() => setPreviewDocId(null)} />
    </div>
  );
}
