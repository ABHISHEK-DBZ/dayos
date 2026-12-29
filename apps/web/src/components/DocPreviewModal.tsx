"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, FileText, X } from "lucide-react";
import { fetchFromApi } from "@/lib/api";

interface DocPreviewModalProps {
  docId: string | null;
  onClose: () => void;
}

interface PreviewData {
  id: string;
  title: string;
  category: string;
  doc_type: string;
  url?: string | null;
  content: string;
  blocks: Array<{ type: string; text: string }>;
}

export function DocPreviewModal({ docId, onClose }: DocPreviewModalProps) {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<PreviewData | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!docId) {
      setData(null);
      return;
    }
    setLoading(true);
    fetchFromApi<PreviewData>(`/api/v1/documents/${docId}/preview`)
      .then((res) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [docId]);

  if (!mounted || !docId) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-md">
      <div className="w-full max-w-2xl max-h-[85vh] rounded-3xl bg-white dark:bg-[#14171f] border border-slate-200/80 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100 dark:border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {data?.doc_type || "Document"} • {data?.category || "Preview"}
              </div>
              <h2 className="text-lg font-extrabold text-[var(--text-primary)] truncate">
                {data?.title || "Loading document..."}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {data?.url && (
              <a
                href={data.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <span>Open External</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-300 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {loading ? (
            <p className="text-xs text-slate-400">Loading document preview...</p>
          ) : data?.blocks && data.blocks.length > 0 ? (
            data.blocks.map((blk, idx) => {
              if (blk.type.startsWith("heading_")) {
                return (
                  <h3 key={idx} className="text-base font-extrabold text-[var(--text-primary)] pt-2">
                    {blk.text}
                  </h3>
                );
              }
              if (blk.type === "code") {
                return (
                  <pre key={idx} className="rounded-2xl bg-slate-900 text-slate-100 p-4 text-xs overflow-x-auto">
                    {blk.text}
                  </pre>
                );
              }
              if (blk.type === "bulleted_list_item" || blk.type === "numbered_list_item" || blk.type === "to_do") {
                return (
                  <div key={idx} className="flex items-start gap-2 pl-2">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>{blk.text}</span>
                  </div>
                );
              }
              return <p key={idx}>{blk.text}</p>;
            })
          ) : (
            <div className="whitespace-pre-line">{data?.content || "No preview available."}</div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
