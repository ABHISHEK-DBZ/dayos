"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bot,
  Check,
  Clock,
  FolderKanban,
  GraduationCap,
  Send,
  Wallet,
} from "lucide-react";

interface StoryChapter {
  id: string;
  time: string;
  title: string;
  narrative: string;
  outcome: string;
  icon: typeof GraduationCap;
}

const CHAPTERS: StoryChapter[] = [
  {
    id: "morning",
    time: "08:15",
    title: "Campus schedule & attendance guard",
    narrative:
      "Before your first lecture, DAYOS checks Semester 5 attendance margins across every subject and surfaces Room 408 on your Android lock screen.",
    outcome: "CS402 safe at 88.3% · 3 classes can still be skipped",
    icon: GraduationCap,
  },
  {
    id: "midday",
    time: "13:30",
    title: "Shared flat Khata & instant split",
    narrative:
      "Paid for the cloud server or flat groceries via UPI? Log it in three seconds on Android. DAYOS updates the peer ledger and drafts a polite settlement nudge.",
    outcome: "Ralph Verma owes ₹2,640 · 1-click WhatsApp draft ready",
    icon: Wallet,
  },
  {
    id: "evening",
    time: "18:45",
    title: "Hackathon sprint & RFC triage",
    narrative:
      "On your laptop, deep work takes over. Sprint milestones, pull-request reviews, and calendar blocks live in one keyboard-driven queue without switching apps.",
    outcome: "Sprint 14 at 75% capacity · 19:30 release window locked",
    icon: FolderKanban,
  },
  {
    id: "night",
    time: "23:30",
    title: "Autonomous nightly executive brief",
    narrative:
      "Ten background agents reconcile the day's completed tasks, flag tomorrow's 09:00 overlap, and wait for your one-click approval before moving anything.",
    outcome: "Human-in-the-loop gate · Zero silent calendar edits",
    icon: Bot,
  },
];

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function StoryTimeline() {
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>("morning");
  const [nudgeSent, setNudgeSent] = useState(false);
  const [briefApproved, setBriefApproved] = useState(false);

  return (
    <section
      id="story"
      className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 sm:py-28"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="max-w-[44rem] mb-14 space-y-3">
          <h2 className="text-[32px] sm:text-[44px] font-medium text-[var(--text-primary)] leading-[1.08] tracking-[-0.025em]">
            From{" "}
            <span className="font-display-serif italic font-normal text-[var(--accent)]">
              morning lecture
            </span>{" "}
            to midnight deploy
          </h2>
          <p className="text-[16px] text-[var(--text-secondary)] leading-[1.6]">
            Scroll through a single day inside DAYOS. Every chapter connects
            your university timetable, shared finances, and engineering sprints
            into one continuous timeline.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Scroll-triggered Story Chapters */}
          <div className="lg:col-span-6 space-y-6">
            {CHAPTERS.map((chapter) => {
              const Icon = chapter.icon;
              const active = activeId === chapter.id;
              return (
                <motion.button
                  key={chapter.id}
                  type="button"
                  onClick={() => setActiveId(chapter.id)}
                  onViewportEnter={() => setActiveId(chapter.id)}
                  viewport={{ amount: 0.55 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                  className={`w-full text-left rounded-[16px] border p-6 sm:p-7 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    active
                      ? "border-[var(--accent)] bg-[var(--bg-surface)] shadow-[0_12px_32px_-16px_rgba(0,0,0,0.12)]"
                      : "border-[var(--border-card)] bg-[var(--bg-surface)]/55 opacity-75 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-8 h-8 rounded-[8px] border flex items-center justify-center ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]"
                        }`}
                      >
                        <Icon className="w-4 h-4" strokeWidth={1.5} />
                      </span>
                      <span className="font-mono-tabular text-[13px] font-medium text-[var(--text-primary)]">
                        {chapter.time}
                      </span>
                    </div>

                    <span
                      className={`text-[12px] font-medium ${
                        active ? "text-[var(--accent)]" : "text-[var(--text-muted)]"
                      }`}
                    >
                      {active ? "Active scene" : "Select"}
                    </span>
                  </div>

                  <h3 className="text-[20px] font-medium text-[var(--text-primary)] mb-2">
                    {chapter.title}
                  </h3>
                  <p className="text-[14px] text-[var(--text-secondary)] leading-[1.6] mb-4">
                    {chapter.narrative}
                  </p>
                  <p className="pt-3 border-t border-[var(--border-subtle)] font-mono-tabular text-[12px] text-[var(--text-muted)]">
                    {chapter.outcome}
                  </p>
                </motion.button>
              );
            })}
          </div>

          {/* Right: Sticky Live Visual Stage */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="rounded-[20px] border border-[var(--border-card)] bg-[#141416] p-3 shadow-[0_24px_64px_-20px_rgba(0,0,0,0.3)]">
              <div className="h-9 px-3 flex items-center justify-between text-[11px] font-mono-tabular text-white/55">
                <span>DAYOS Scene · {CHAPTERS.find((c) => c.id === activeId)?.time}</span>
                <span className="text-emerald-400">Live preview</span>
              </div>

              <div className="rounded-[14px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 min-h-[360px] flex flex-col justify-between overflow-hidden">
                <AnimatePresence mode="wait">
                  {activeId === "morning" && (
                    <motion.div
                      key="morning"
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, transform: "translateY(10px)" }
                      }
                      animate={{ opacity: 1, transform: "translateY(0px)" }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, transform: "translateY(-8px)" }
                      }
                      transition={{ duration: 0.25, ease: EASE_OUT }}
                      className="space-y-5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[12px] text-[var(--text-muted)]">
                            Semester 5 · Attendance monitor
                          </p>
                          <h4 className="text-[20px] font-medium text-[var(--text-primary)] mt-0.5">
                            CS402 Distributed Systems
                          </h4>
                        </div>
                        <span className="font-mono-tabular text-[26px] font-medium text-[var(--accent)]">
                          88.3%
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {[
                          { code: "CS402", name: "Distributed Systems", pct: 88, room: "Room 408 · 09:00" },
                          { code: "CS405", name: "Database Internals", pct: 92, room: "Room 204 · 11:00" },
                          { code: "CS409", name: "Compiler Design", pct: 79, room: "Lab 02 · 14:30" },
                        ].map((course) => (
                          <div
                            key={course.code}
                            className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                          >
                            <div className="flex items-center justify-between text-[13px] mb-2">
                              <span className="font-medium text-[var(--text-primary)]">
                                {course.code} · {course.name}
                              </span>
                              <span className="font-mono-tabular text-[var(--text-secondary)]">
                                {course.pct}%
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                              <div
                                style={{ width: `${course.pct}%` }}
                                className="h-full rounded-full bg-[var(--accent)]"
                              />
                            </div>
                            <p className="text-[12px] text-[var(--text-muted)] mt-2">
                              {course.room}
                            </p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeId === "midday" && (
                    <motion.div
                      key="midday"
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, transform: "translateY(10px)" }
                      }
                      animate={{ opacity: 1, transform: "translateY(0px)" }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, transform: "translateY(-8px)" }
                      }
                      transition={{ duration: 0.25, ease: EASE_OUT }}
                      className="space-y-5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[12px] text-[var(--text-muted)]">
                            Khata peer ledger
                          </p>
                          <h4 className="text-[20px] font-medium text-[var(--text-primary)] mt-0.5">
                            Ralph Verma · Server Split
                          </h4>
                        </div>
                        <span className="font-mono-tabular text-[26px] font-medium text-[var(--text-primary)]">
                          +₹2,640
                        </span>
                      </div>

                      <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2">
                        <p className="text-[12px] text-[var(--text-muted)]">
                          AI-drafted settlement message
                        </p>
                        <p className="text-[14px] text-[var(--text-primary)] leading-[1.55]">
                          &ldquo;Hey Ralph, logged the ₹5,280 cloud server renewal
                          in DAYOS Khata. Your half comes to ₹2,640 whenever you
                          get a minute.&rdquo;
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setNudgeSent((prev) => !prev)}
                        className="w-full h-11 rounded-[10px] bg-[var(--text-primary)] text-[var(--bg-canvas)] text-[14px] font-medium flex items-center justify-center gap-2 btn-press"
                      >
                        {nudgeSent ? (
                          <>
                            <Check className="w-4 h-4 text-[var(--accent)]" strokeWidth={2} />
                            <span>WhatsApp nudge queued</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" strokeWidth={1.5} />
                            <span>Approve &amp; send reminder</span>
                          </>
                        )}
                      </button>
                    </motion.div>
                  )}

                  {activeId === "evening" && (
                    <motion.div
                      key="evening"
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, transform: "translateY(10px)" }
                      }
                      animate={{ opacity: 1, transform: "translateY(0px)" }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, transform: "translateY(-8px)" }
                      }
                      transition={{ duration: 0.25, ease: EASE_OUT }}
                      className="space-y-5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[12px] text-[var(--text-muted)]">
                            Sprint 14 · Engineering queue
                          </p>
                          <h4 className="text-[20px] font-medium text-[var(--text-primary)] mt-0.5">
                            Release readiness
                          </h4>
                        </div>
                        <span className="font-mono-tabular text-[13px] text-[var(--accent)] font-medium">
                          3 of 4 green
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {[
                          { label: "FastAPI SQLite migrations", status: "Verified", done: true },
                          { label: "Next.js TypeScript build", status: "Passing", done: true },
                          { label: "Android WorkManager sync", status: "Passing", done: true },
                          { label: "Final demo pitch deck", status: "19:30 block", done: false },
                        ].map((row) => (
                          <div
                            key={row.label}
                            className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 flex items-center justify-between gap-3"
                          >
                            <span className="text-[14px] text-[var(--text-primary)]">
                              {row.label}
                            </span>
                            <span
                              className={`font-mono-tabular text-[12px] ${
                                row.done ? "text-[var(--accent)]" : "text-[var(--text-muted)]"
                              }`}
                            >
                              {row.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeId === "night" && (
                    <motion.div
                      key="night"
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, transform: "translateY(10px)" }
                      }
                      animate={{ opacity: 1, transform: "translateY(0px)" }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, transform: "translateY(-8px)" }
                      }
                      transition={{ duration: 0.25, ease: EASE_OUT }}
                      className="space-y-5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[12px] text-[var(--text-muted)]">
                            Executive Orchestrator
                          </p>
                          <h4 className="text-[20px] font-medium text-[var(--text-primary)] mt-0.5">
                            Proposed tomorrow plan
                          </h4>
                        </div>
                        <Clock className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.5} />
                      </div>

                      <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2.5 text-[13px] text-[var(--text-secondary)]">
                        <p className="text-[var(--text-primary)] font-medium">
                          1 conflict resolved for tomorrow
                        </p>
                        <p>
                          Moved 10:00 Design Review to 14:00 so it no longer
                          overlaps with your CS405 Database lab.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setBriefApproved((prev) => !prev)}
                        className="w-full h-11 rounded-[10px] bg-[var(--text-primary)] text-[var(--bg-canvas)] text-[14px] font-medium flex items-center justify-center gap-2 btn-press"
                      >
                        {briefApproved ? (
                          <>
                            <Check className="w-4 h-4 text-[var(--accent)]" strokeWidth={2} />
                            <span>Schedule change applied</span>
                          </>
                        ) : (
                          <span>Approve schedule change</span>
                        )}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="pt-4 mt-5 border-t border-[var(--border-subtle)] flex items-center justify-between text-[12px] font-mono-tabular text-[var(--text-muted)]">
                  <span>SQLite local store</span>
                  <span>Laptop + Android in sync</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
