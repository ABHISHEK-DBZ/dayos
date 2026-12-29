"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Bot } from "lucide-react";

const QUICK_PROMPTS = [
  "Nudge Ralph for ₹2,640 & check CS402 attendance.",
  "Move 10:00 Design Review past Database lab.",
  "Summarize Sprint 14 release blockers.",
];

const LOGS = [
  {
    prompt: "Nudge Ralph for ₹2,640 & check CS402 attendance.",
    steps: [
      "khata_ledger.get_pending(contact='Ralph Verma') → ₹2,640",
      "whatsapp_draft.create(amount=2640) → Draft ready",
      "college.attendance_margin(course='CS402') → 88.3% (Safe)",
    ],
  },
  {
    prompt: "Move 10:00 Design Review past Database lab.",
    steps: [
      "calendar.detect_conflict('10:00') → CS405 Database Lab",
      "calendar.propose_slot('14:00') → Open window found",
      "orchestrator.await_approval() → Waiting 1-click confirm",
    ],
  },
  {
    prompt: "Summarize Sprint 14 release blockers.",
    steps: [
      "tasks.query(sprint='Sprint 14', status='open') → 1 open",
      "ci_check.verify('FastAPI + Next.js') → Passing",
      "schedule.lock_window('19:30') → Pitch deck queued",
    ],
  },
];

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function PremotioAgentsStage() {
  const shouldReduceMotion = useReducedMotion();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [customInput, setCustomInput] = useState("");
  const [customLog, setCustomLog] = useState<string[] | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    setCustomLog([
      `orchestrator.parse("${customInput.trim()}")`,
      "sqlite_store.query_context() → 15 modules indexed",
      "action_gate.ready() → Prepared for 1-click approval",
    ]);
    setCustomInput("");
  };

  const activeLog = customLog ?? LOGS[selectedIdx].steps;

  return (
    <section
      id="agents"
      className="bg-[var(--bg-canvas)] text-[var(--text-primary)] py-20 sm:py-28 border-t border-[var(--border-subtle)] transition-colors duration-200 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-16 space-y-12">
        <motion.div
          initial={
            shouldReduceMotion
              ? false
              : { opacity: 0, transform: "translateY(24px)" }
          }
          whileInView={{ opacity: 1, transform: "translateY(0px)" }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end"
        >
          <div className="lg:col-span-7">
            <h2 className="text-[44px] sm:text-[68px] lg:text-[84px] font-medium leading-[0.94] tracking-[-0.04em]">
              Connect your AI agents →{" "}
              <span className="text-emerald-600 dark:text-emerald-400">Live</span>
            </h2>
          </div>

          <div className="lg:col-span-5 space-y-2 text-[16px] font-medium leading-[1.45]">
            <p className="text-[var(--text-primary)]">
              Ten specialist daemons watch your classes, Khata splits, and
              calendar conflicts.
            </p>
            <p className="text-[var(--text-muted)] sm:pl-10">
              Every action pauses at a human-in-the-loop gate before sending.
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center gap-3">
              {[
                { label: "Attendance Guard", rot: -2 },
                { label: "Khata Nudger", rot: 1.5 },
                { label: "Sprint Watcher", rot: -1.5 },
              ].map((pill, i) => (
                <motion.span
                  key={pill.label}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, transform: "translateY(14px) rotate(0deg)" }
                  }
                  whileInView={{
                    opacity: 1,
                    transform: `translateY(0px) rotate(${pill.rot}deg)`,
                  }}
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.4, delay: i * 0.08, ease: EASE_OUT }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-card)] text-[13px] font-medium text-[var(--text-primary)] pm-caption-shadow cursor-default"
                >
                  <Bot className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} />
                  <span>{pill.label}</span>
                </motion.span>
              ))}
            </div>

            <motion.div
              initial={
                shouldReduceMotion
                  ? false
                  : { opacity: 0, transform: "translateY(20px)" }
              }
              whileInView={{ opacity: 1, transform: "translateY(0px)" }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, delay: 0.1, ease: EASE_OUT }}
              className="rounded-[20px] bg-[var(--bg-surface)] border border-[var(--border-card)] p-5 sm:p-6 pm-caption-shadow space-y-4"
            >
              <div className="flex items-center justify-between text-[13px] pb-3 border-b border-[var(--border-subtle)]">
                <span className="font-semibold text-[var(--text-primary)]">
                  DAYOS × Orchestrator
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-medium font-mono-tabular text-[12px]">
                  Connected
                </span>
              </div>

              <div className="space-y-2">
                {QUICK_PROMPTS.map((prompt, idx) => {
                  const active = !customLog && selectedIdx === idx;
                  return (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => {
                        setCustomLog(null);
                        setSelectedIdx(idx);
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-[12px] text-[13px] font-medium transition-colors btn-press ${
                        active
                          ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                          : "bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:opacity-85"
                      }`}
                    >
                      {prompt}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} className="relative pt-1">
                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="Describe a command..."
                  aria-label="Describe a command for DAYOS Orchestrator"
                  className="w-full h-11 pl-4 pr-12 rounded-full bg-[var(--bg-subtle)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  aria-label="Send command"
                  className="absolute right-1.5 top-2.5 w-8 h-8 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center btn-press"
                >
                  <ArrowUp className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </form>
            </motion.div>
          </div>

          <motion.div
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, transform: "translateY(24px)" }
            }
            whileInView={{ opacity: 1, transform: "translateY(0px)" }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.15, ease: EASE_OUT }}
            className="lg:col-span-7 rounded-[20px] bg-[#000000] text-white p-6 sm:p-8 flex flex-col justify-between border border-white/10 shadow-[0_24px_64px_-20px_rgba(0,0,0,0.4)] relative overflow-hidden"
          >
            <div className="flex items-center justify-between text-[12px] font-mono-tabular text-white/55 pb-4 border-b border-white/10">
              <span>orchestrator.stream</span>
              <span className="text-emerald-400">Port 8000 · Local</span>
            </div>

            <div className="my-6 space-y-3">
              {activeLog.map((line, i) => (
                <motion.div
                  key={`${line}-${i}`}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, transform: "translateX(-10px)" }
                  }
                  animate={{ opacity: 1, transform: "translateX(0px)" }}
                  transition={{ duration: 0.28, delay: i * 0.08, ease: EASE_OUT }}
                  className="rounded-[10px] bg-white/[0.06] border border-white/10 px-4 py-3 font-mono-tabular text-[13px] text-white/90"
                >
                  <span className="text-emerald-400 mr-2">&gt;</span>
                  {line}
                </motion.div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[12px] text-white/55">
              <span>Human approval required for external sends</span>
              <span className="font-mono-tabular text-white flex items-center gap-1.5">
                <span>0 silent mutations</span>
                {!shouldReduceMotion && (
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ repeat: Infinity, duration: 1.1 }}
                    className="inline-block w-1.5 h-3.5 bg-emerald-400"
                  />
                )}
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
