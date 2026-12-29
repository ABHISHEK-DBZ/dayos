"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Calendar, Check, Clock, FolderKanban, Wallet } from "lucide-react";

type ExplorerTab = "executive" | "finance" | "projects";

const TABS: { id: ExplorerTab; label: string; icon: typeof Calendar }[] = [
  { id: "executive", label: "Daily plan", icon: Calendar },
  { id: "finance", label: "Finance & Khata", icon: Wallet },
  { id: "projects", label: "Sprint workload", icon: FolderKanban },
];

const BALANCE_SERIES = [
  { month: "Nov", amount: "₹28,400", pct: 48, current: false },
  { month: "Dec", amount: "₹22,100", pct: 36, current: false },
  { month: "Jan", amount: "₹36,900", pct: 68, current: false },
  { month: "Feb", amount: "₹31,200", pct: 56, current: false },
  { month: "Mar", amount: "₹48,729", pct: 90, current: true },
];

const KHATA_BALANCES = [
  { id: "k1", name: "Ralph Verma", note: "Cloud server split", amount: "+₹2,640" },
  { id: "k2", name: "Lucie Nair", note: "Flat groceries & Wi-Fi", amount: "+₹3,460" },
  { id: "k3", name: "Frankie Rao", note: "Hackathon hardware kit", amount: "+₹2,400" },
];

const SPRINT_PHASES = [
  { phase: "Planning", date: "Aug 07", detail: "Schemas & API contracts", active: false },
  { phase: "Design", date: "Aug 14", detail: "Tokens & layout audit", active: false },
  { phase: "Development", date: "Aug 21", detail: "FastAPI + Next.js build", active: true },
  { phase: "Deployment", date: "Aug 28", detail: "Container & DB migration", active: false },
  { phase: "Testing", date: "Sep 04", detail: "End-to-end verification", active: false },
];

const TEAM_WORKLOAD = [
  { name: "Abhishek", pct: 85, lead: true },
  { name: "Frankie", pct: 78, lead: false },
  { name: "Anna", pct: 64, lead: false },
  { name: "Alif", pct: 52, lead: false },
  { name: "Lucie", pct: 40, lead: false },
];

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function WorkspaceExplorer() {
  const shouldReduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<ExplorerTab>("executive");
  const [settledIds, setSettledIds] = useState<Record<string, boolean>>({});
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const toggleSettle = (id: string) => {
    setSettledIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="workspace"
      className="bg-[var(--bg-canvas)] text-[var(--text-primary)] border-t border-[var(--border-subtle)] py-20 sm:py-28 transition-colors duration-200 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-16">
        <motion.div
          initial={
            shouldReduceMotion
              ? false
              : { opacity: 0, transform: "translateY(24px)" }
          }
          whileInView={{ opacity: 1, transform: "translateY(0px)" }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10"
        >
          <div className="max-w-[40rem] space-y-2">
            <h2 className="text-[40px] sm:text-[58px] font-medium leading-[0.94] tracking-[-0.04em]">
              Make it once.{" "}
              <span className="text-sky-600 dark:text-sky-400">
                Inspect every view.
              </span>
            </h2>
            <p className="text-[16px] font-medium text-[var(--text-muted)] pt-2">
              Switch between daily scheduling, Khata balance tracking, and
              sprint capacity inside one local shell.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Workspace views"
            className="inline-flex flex-wrap p-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-card)] pm-caption-shadow"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex items-center gap-2 px-4 h-9 rounded-full text-[13px] font-medium btn-press ${
                    selected ? "text-[var(--bg-canvas)]" : "text-[var(--text-primary)]"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="pm-workspace-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 300, damping: 28 }
                      }
                      className="absolute inset-0 rounded-full bg-[var(--text-primary)]"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" strokeWidth={1.75} />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={
            shouldReduceMotion
              ? false
              : { opacity: 0, transform: "translateY(28px) scale(0.98)" }
          }
          whileInView={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: EASE_OUT }}
          className="relative rounded-[20px] bg-[var(--bg-surface)] border border-[var(--border-card)] pm-caption-shadow overflow-hidden"
        >
          <div className="h-12 px-6 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-[13px]">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-semibold">DAYOS</span>
              <span className="text-[var(--text-muted)]">/</span>
              <span className="text-[var(--text-muted)]">
                {TABS.find((t) => t.id === activeTab)?.label}
              </span>
            </div>
            <span className="font-mono-tabular text-[12px] text-[var(--text-muted)]">
              Abhishek Verma
            </span>
          </div>

          <div className="p-6 sm:p-8">
            <AnimatePresence mode="wait">
              {activeTab === "executive" && (
                <motion.div
                  key="executive"
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { opacity: 0, transform: "translateY(10px)" }
                  }
                  animate={{ opacity: 1, transform: "translateY(0px)" }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, transform: "translateY(-6px)" }
                  }
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6"
                >
                  <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      {
                        code: "01",
                        status: "Completed",
                        accent: "text-emerald-600 dark:text-emerald-400",
                        title: "Multi-agent dispatch router",
                        body: "Asynchronous orchestration and local SQLite state caching.",
                        foot: "4 of 4 sub-tasks",
                      },
                      {
                        code: "02",
                        status: "Active",
                        accent: "text-sky-600 dark:text-sky-400",
                        title: "Autonomous college sync",
                        body: "Aligning CS402 lecture blocks with hackathon milestones.",
                        foot: "Focus session 00:30",
                      },
                      {
                        code: "03",
                        status: "Verified",
                        accent: "text-emerald-600 dark:text-emerald-400",
                        title: "Khata peer lending engine",
                        body: "Split-bill tracking and one-click reminder drafts.",
                        foot: "₹8,500 tracked",
                      },
                      {
                        code: "04",
                        status: "Upcoming",
                        accent: "text-amber-600 dark:text-amber-400",
                        title: "Production release build",
                        body: "Packaging FastAPI endpoints and Next.js static assets.",
                        foot: "Due in 18 hours",
                      },
                    ].map((card) => (
                      <motion.div
                        key={card.code}
                        whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                        className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[12px] mb-2 font-mono-tabular text-[var(--text-muted)]">
                            <span>{card.code}</span>
                            <span className={`font-medium ${card.accent}`}>{card.status}</span>
                          </div>
                          <h4 className="text-[16px] font-semibold text-[var(--text-primary)] mb-1">
                            {card.title}
                          </h4>
                          <p className="text-[13px] text-[var(--text-muted)] leading-[1.45]">
                            {card.body}
                          </p>
                        </div>
                        <p className="pt-3 border-t border-[var(--border-subtle)] font-mono-tabular text-[12px] text-[var(--text-muted)]">
                          {card.foot}
                        </p>
                      </motion.div>
                    ))}
                  </div>

                  <div className="lg:col-span-4 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-[15px] font-semibold">Upcoming events</h3>
                        <span className="font-mono-tabular text-[12px] text-[var(--text-muted)]">
                          Dec 2026
                        </span>
                      </div>

                      <div className="divide-y divide-[var(--border-subtle)]">
                        {[
                          { title: "AI Architecture Sync", day: "Fri 11", time: "12:30" },
                          { title: "CS402 Distributed Systems", day: "Sat 12", time: "09:00" },
                          { title: "Hackathon Final Pitch", day: "Sun 13", time: "16:00" },
                        ].map((ev) => (
                          <div key={ev.title} className="py-3 space-y-1">
                            <div className="flex items-center justify-between text-[14px] font-medium">
                              <span>{ev.title}</span>
                              <span className="font-mono-tabular text-[12px] text-[var(--text-muted)]">
                                {ev.day}
                              </span>
                            </div>
                            <div className="inline-flex items-center gap-1.5 font-mono-tabular text-[12px] text-[var(--text-muted)]">
                              <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                              <span>{ev.time}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <p className="pt-3 border-t border-[var(--border-subtle)] font-mono-tabular text-[12px] text-emerald-600 dark:text-emerald-400">
                      0 schedule conflicts
                    </p>
                  </div>
                </motion.div>
              )}

              {activeTab === "finance" && (
                <motion.div
                  key="finance"
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { opacity: 0, transform: "translateY(10px)" }
                  }
                  animate={{ opacity: 1, transform: "translateY(0px)" }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, transform: "translateY(-6px)" }
                  }
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6"
                >
                  <div className="lg:col-span-8 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 flex flex-col justify-between gap-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-[13px] text-[var(--text-muted)]">Total liquid balance</p>
                        <p className="text-[40px] font-medium font-mono-tabular leading-none tracking-[-0.03em] mt-1">
                          ₹48,729
                        </p>
                      </div>
                      <span className="font-mono-tabular text-[13px] font-medium text-emerald-600 dark:text-emerald-400">
                        +14% vs last month
                      </span>
                    </div>

                    <div className="h-44 flex items-end justify-between gap-3 pt-4 border-t border-[var(--border-subtle)]">
                      {BALANCE_SERIES.map((bar, idx) => {
                        const highlighted = hoveredMonth === bar.month || bar.current;
                        return (
                          <div
                            key={bar.month}
                            onMouseEnter={() => setHoveredMonth(bar.month)}
                            onMouseLeave={() => setHoveredMonth(null)}
                            className="flex-1 h-full flex flex-col items-center justify-end gap-2 cursor-default"
                          >
                            <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                              {bar.amount}
                            </span>
                            <div className="w-full max-w-[56px] h-28 flex items-end">
                              <motion.div
                                initial={
                                  shouldReduceMotion
                                    ? { height: `${bar.pct}%` }
                                    : { transform: "scaleY(0.1)", opacity: 0 }
                                }
                                animate={{ transform: "scaleY(1)", opacity: 1 }}
                                transition={{
                                  duration: 0.45,
                                  delay: idx * 0.05,
                                  ease: EASE_OUT,
                                }}
                                style={{
                                  height: `${bar.pct}%`,
                                  transformOrigin: "bottom",
                                }}
                                className={`w-full rounded-[6px] transition-colors duration-150 ${
                                  highlighted
                                    ? "bg-emerald-500"
                                    : "bg-[var(--text-muted)]/25"
                                }`}
                              />
                            </div>
                            <span className="font-mono-tabular text-[12px] text-[var(--text-muted)]">
                              {bar.month}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-4 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[15px] font-semibold">Khata receivables</h3>
                        <span className="font-mono-tabular text-[13px] font-medium text-emerald-600 dark:text-emerald-400">
                          +₹8,500
                        </span>
                      </div>

                      <ul className="divide-y divide-[var(--border-subtle)]" role="list">
                        {KHATA_BALANCES.map((entry) => {
                          const settled = Boolean(settledIds[entry.id]);
                          return (
                            <li key={entry.id}>
                              <button
                                type="button"
                                onClick={() => toggleSettle(entry.id)}
                                aria-pressed={settled}
                                className="w-full py-3 px-2 -mx-2 rounded-[8px] flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-surface)] transition-colors btn-press"
                              >
                                <div className="min-w-0">
                                  <p
                                    className={`text-[14px] font-medium truncate ${
                                      settled ? "line-through text-[var(--text-muted)]" : "text-[var(--text-primary)]"
                                    }`}
                                  >
                                    {entry.name}
                                  </p>
                                  <p className="text-[12px] text-[var(--text-muted)] truncate">
                                    {settled ? "Marked settled" : entry.note}
                                  </p>
                                </div>
                                <span className="font-mono-tabular text-[13px] font-medium shrink-0 flex items-center gap-1.5">
                                  {settled && <Check className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2} />}
                                  {entry.amount}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <p className="pt-3 border-t border-[var(--border-subtle)] text-[12px] text-[var(--text-muted)]">
                      Click any contact to toggle settle
                    </p>
                  </div>
                </motion.div>
              )}

              {activeTab === "projects" && (
                <motion.div
                  key="projects"
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { opacity: 0, transform: "translateY(10px)" }
                  }
                  animate={{ opacity: 1, transform: "translateY(0px)" }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, transform: "translateY(-6px)" }
                  }
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {SPRINT_PHASES.map((phase) => (
                      <div
                        key={phase.phase}
                        className={`rounded-[12px] border p-4 ${
                          phase.active
                            ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                        }`}
                      >
                        <span className="font-mono-tabular text-[11px] opacity-60 block">
                          {phase.date}
                        </span>
                        <p className="text-[14px] font-semibold mt-1">{phase.phase}</p>
                        <p className="text-[12px] opacity-75 mt-0.5">{phase.detail}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-[15px] font-semibold">Team capacity</h3>
                      <span className="font-mono-tabular text-[13px] text-[var(--text-muted)]">
                        75% allocated
                      </span>
                    </div>

                    <ul className="space-y-3" role="list">
                      {TEAM_WORKLOAD.map((member, idx) => (
                        <li
                          key={member.name}
                          className="grid grid-cols-[96px_1fr_44px] items-center gap-3 text-[13px]"
                        >
                          <span className="font-medium truncate">{member.name}</span>
                          <div className="h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                            <motion.div
                              initial={
                                shouldReduceMotion
                                  ? { width: `${member.pct}%` }
                                  : { transform: "scaleX(0.1)" }
                              }
                              animate={{ transform: "scaleX(1)" }}
                              transition={{
                                duration: 0.45,
                                delay: idx * 0.05,
                                ease: EASE_OUT,
                              }}
                              style={{
                                width: `${member.pct}%`,
                                transformOrigin: "left",
                              }}
                              className={`h-full rounded-full ${
                                member.lead ? "bg-emerald-500" : "bg-[var(--text-muted)]/45"
                              }`}
                            />
                          </div>
                          <span className="font-mono-tabular text-[12px] text-[var(--text-muted)] text-right">
                            {member.pct}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4 text-[13px]">
              <span className="text-[var(--text-muted)] font-mono-tabular">
                Local FastAPI engine · Port 8000
              </span>

              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)] hover:opacity-75 transition-opacity"
              >
                <span>Open live workspace</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
