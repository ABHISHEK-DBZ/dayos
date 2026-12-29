"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, FileUp, Sparkles, X } from "lucide-react";

export interface SlideField {
  key: string;
  label: string;
  description?: string;
  type?: "text" | "textarea" | "number" | "url" | "select" | "file";
  placeholder?: string;
  required?: boolean;
  defaultValue?: string;
  options?: Array<{ label: string; value: string }>;
  accept?: string;
  actionButton?: {
    label: string;
    onClick: (
      currentValues: Record<string, string>,
      setValues: React.Dispatch<React.SetStateAction<Record<string, string>>>
    ) => Promise<void> | void;
  };
}

interface SlideStepModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  steps: SlideField[];
  submitLabel?: string;
  onSubmit: (
    values: Record<string, string>,
    files: Record<string, File | null>
  ) => Promise<void> | void;
}

export function SlideStepModal({
  open,
  onClose,
  title,
  subtitle,
  steps,
  submitLabel = "Save",
  onSubmit,
}: SlideStepModalProps) {
  const prefersReduced = useReducedMotion();
  const [stepIdx, setStepIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [values, setValues] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [busy, setBusy] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setStepIdx(0);
      setDirection(1);
      setError("");
      const init: Record<string, string> = {};
      steps.forEach((s) => {
        if (s.defaultValue !== undefined) init[s.key] = s.defaultValue;
      });
      setValues(init);
      setFiles({});
    }
  }, [open, steps]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !open || steps.length === 0) return null;

  const current = steps[stepIdx];
  const isLast = stepIdx === steps.length - 1;
  const val = values[current.key] ?? "";
  const fileVal = files[current.key] ?? null;

  const validateCurrent = () => {
    if (current.required) {
      if (current.type === "file" && !fileVal) {
        setError(`Please upload a file for ${current.label}.`);
        return false;
      }
      if (current.type !== "file" && !val.trim()) {
        setError(`Please enter ${current.label.toLowerCase()}.`);
        return false;
      }
    }
    setError("");
    return true;
  };

  const handleNext = async () => {
    if (!validateCurrent()) return;
    if (!isLast) {
      setDirection(1);
      setStepIdx((i) => i + 1);
      return;
    }
    setBusy(true);
    try {
      await onSubmit(values, files);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleBack = () => {
    if (stepIdx === 0) return;
    setError("");
    setDirection(-1);
    setStepIdx((i) => i - 1);
  };

  const progress = Math.round(((stepIdx + 1) / steps.length) * 100);

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-md">
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReduced ? undefined : { opacity: 0, scale: 0.94, y: 18 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#14171f] border border-slate-200/80 dark:border-white/10 shadow-2xl overflow-hidden"
      >
        {/* Top Progress Bar */}
        <div className="h-1 w-full bg-slate-100 dark:bg-white/5">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-5 pb-3 border-b border-slate-100 dark:border-white/10">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <span>Step {stepIdx + 1} of {steps.length}</span>
              {subtitle && <span className="text-slate-400">• {subtitle}</span>}
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] mt-0.5">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sliding Step Content */}
        <div className="px-6 py-6 min-h-[190px] flex flex-col justify-center overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current.key}
              custom={direction}
              initial={prefersReduced ? false : { opacity: 0, x: direction * 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, x: direction * -28 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-3"
            >
              <label className="block text-sm font-bold text-[var(--text-primary)]">
                {current.label}
                {current.required && <span className="text-rose-500 ml-1">*</span>}
              </label>
              {current.description && (
                <p className="text-xs text-[var(--text-secondary)]">
                  {current.description}
                </p>
              )}

              {current.type === "textarea" ? (
                <textarea
                  autoFocus
                  rows={4}
                  value={val}
                  onChange={(e) => setValues((p) => ({ ...p, [current.key]: e.target.value }))}
                  placeholder={current.placeholder}
                  className="w-full rounded-2xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              ) : current.type === "select" ? (
                <select
                  autoFocus
                  value={val}
                  onChange={(e) => setValues((p) => ({ ...p, [current.key]: e.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-emerald-500/40"
                >
                  {(current.options || []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : current.type === "file" ? (
                <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/20 bg-slate-50 dark:bg-white/[0.03] hover:border-emerald-500/60 px-4 py-7 cursor-pointer transition-colors">
                  <FileUp className="w-7 h-7 text-emerald-500" />
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {fileVal ? fileVal.name : current.placeholder || "Click to choose PDF, DOCX, or TXT"}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {fileVal ? `${Math.max(1, Math.round(fileVal.size / 1024))} KB selected` : "Max 10 MB"}
                  </span>
                  <input
                    type="file"
                    accept={current.accept || ".pdf,.docx,.doc,.txt,.md"}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0] || null;
                      setFiles((p) => ({ ...p, [current.key]: f }));
                    }}
                  />
                </label>
              ) : (
                <input
                  autoFocus
                  type={current.type || "text"}
                  value={val}
                  onChange={(e) => setValues((p) => ({ ...p, [current.key]: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleNext();
                    }
                  }}
                  placeholder={current.placeholder}
                  className="w-full rounded-2xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              )}

              {current.actionButton && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={async () => {
                    setActionBusy(true);
                    setError("");
                    try {
                      await current.actionButton!.onClick(values, setValues);
                    } catch (err: any) {
                      setError(err?.message || "Fetch failed");
                    } finally {
                      setActionBusy(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 px-3 py-1.5 text-xs font-bold transition-colors disabled:opacity-60"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{actionBusy ? "Fetching..." : current.actionButton.label}</span>
                </button>
              )}

              {error && (
                <p className="text-xs font-medium text-rose-500">{error}</p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-white/[0.03] border-t border-slate-100 dark:border-white/10">
          <button
            type="button"
            onClick={stepIdx === 0 ? onClose : handleBack}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
          >
            {stepIdx > 0 && <ArrowLeft className="w-3.5 h-3.5" />}
            <span>{stepIdx === 0 ? "Cancel" : "Back"}</span>
          </button>

          <div className="flex items-center gap-1.5">
            {steps.map((s, idx) => (
              <span
                key={s.key}
                className={`h-1.5 rounded-full transition-all ${
                  idx === stepIdx
                    ? "w-5 bg-emerald-500"
                    : idx < stepIdx
                    ? "w-2 bg-emerald-500/50"
                    : "w-2 bg-slate-300 dark:bg-white/15"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-charcoal-900 dark:bg-white text-white dark:text-charcoal-900 hover:opacity-90 text-xs font-bold shadow-sm transition-all disabled:opacity-60"
          >
            <span>{busy ? "Saving..." : isLast ? submitLabel : "Next"}</span>
            {isLast ? <Check className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
