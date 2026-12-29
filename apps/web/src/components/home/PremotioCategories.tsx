"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ParticleStarCanvas } from "./ParticleStarCanvas";

const CATEGORIES = [
  {
    name: "Executive",
    code: "01",
    metric: "10 Daemons",
    headline: "Autonomous daily orchestration",
    cards: [
      { title: "Morning brief", stat: "08:00", light: false },
      { title: "Conflict guard", stat: "0 overlaps", light: true },
      { title: "1-click approve", stat: "Ready", light: false },
    ],
  },
  {
    name: "Khata Book",
    code: "02",
    metric: "+₹8,500",
    headline: "Exact paise peer lending & splits",
    cards: [
      { title: "Ralph Verma", stat: "+₹2,640", light: false },
      { title: "Lucie Nair", stat: "+₹3,460", light: true },
      { title: "Frankie Rao", stat: "+₹2,400", light: false },
    ],
  },
  {
    name: "College",
    code: "03",
    metric: "88.3%",
    headline: "Attendance margins & room schedules",
    cards: [
      { title: "CS402 Systems", stat: "88.3%", light: false },
      { title: "CS405 Database", stat: "92.0%", light: true },
      { title: "CS409 Compilers", stat: "79.1%", light: false },
    ],
  },
  {
    name: "Sprints",
    code: "04",
    metric: "Sprint 14",
    headline: "Engineering milestones & RFC queue",
    cards: [
      { title: "FastAPI core", stat: "Verified", light: false },
      { title: "Next.js build", stat: "Passing", light: true },
      { title: "Release 19:30", stat: "75% load", light: false },
    ],
  },
  {
    name: "Android",
    code: "05",
    metric: "15ms sync",
    headline: "Native Kotlin Compose companion",
    cards: [
      { title: "Voice capture", stat: "Active", light: false },
      { title: "UPI quick split", stat: "3s log", light: true },
      { title: "Room SQLite", stat: "Offline-first", light: false },
    ],
  },
  {
    name: "Automations",
    code: "06",
    metric: "6 Rules",
    headline: "Trigger–condition–action workflows",
    cards: [
      { title: "75% threshold", stat: "Alert", light: false },
      { title: "Rent due 1st", stat: "Auto-draft", light: true },
      { title: "Calendar shift", stat: "Propose", light: false },
    ],
  },
];

export function PremotioCategories() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [manualLock, setManualLock] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start center", "end center"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (manualLock || shouldReduceMotion) return;
    const idx = Math.min(
      CATEGORIES.length - 1,
      Math.max(0, Math.floor(latest * CATEGORIES.length))
    );
    setActiveIdx(idx);
  });

  const current = CATEGORIES[activeIdx];

  return (
    <section
      ref={sectionRef}
      id="categories"
      onMouseLeave={() => setManualLock(false)}
      className="bg-[var(--bg-canvas)] text-[var(--text-primary)] py-20 sm:py-28 border-t border-[var(--border-subtle)] transition-colors duration-200"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left 6 cols: Vertical Tick Ruler + Scroll-Synced Drum List */}
        <div className="lg:col-span-6 flex items-stretch gap-6 sm:gap-8">
          <div
            aria-hidden="true"
            className="hidden sm:flex flex-col justify-between py-3 w-5 select-none"
          >
            {Array.from({ length: 24 }).map((_, i) => {
              const target = Math.round((activeIdx / (CATEGORIES.length - 1)) * 23);
              const dist = Math.abs(i - target);
              const near = dist <= 2;
              return (
                <span
                  key={i}
                  className={`block h-[1px] transition-all duration-200 ${
                    near ? "w-5 bg-[var(--text-primary)]" : "w-2 bg-[var(--text-muted)]/35"
                  }`}
                />
              );
            })}
          </div>

          <div className="flex-1 space-y-1">
            {CATEGORIES.map((cat, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onMouseEnter={() => {
                    setManualLock(true);
                    setActiveIdx(idx);
                  }}
                  onClick={() => {
                    setManualLock(true);
                    setActiveIdx(idx);
                  }}
                  className={`w-full py-2.5 flex items-center justify-between text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)] rounded-[8px] px-2 -mx-2 ${
                    active ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]/60 hover:text-[var(--text-primary)]/80"
                  }`}
                >
                  <span className="text-[32px] sm:text-[46px] font-medium leading-[1.05] tracking-[-0.03em] flex items-center gap-3">
                    {active && (
                      <motion.span
                        layoutId="cat-arrow"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 320, damping: 28 }
                        }
                      >
                        <ArrowRight className="w-7 h-7 sm:w-9 sm:h-9" strokeWidth={1.75} />
                      </motion.span>
                    )}
                    <span>{cat.name}</span>
                  </span>
                  <span className="font-mono-tabular text-[13px] font-medium">
                    {cat.metric}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 6 cols: Live Morphing 3D Cards + Particle Field */}
        <div className="lg:col-span-6">
          <div className="relative rounded-[20px] bg-[#000000] text-white p-6 sm:p-10 min-h-[430px] flex flex-col justify-between border border-white/10 shadow-[0_24px_64px_-20px_rgba(0,0,0,0.35)] overflow-hidden">
            {/* Subtle 3D Particle Backdrop */}
            <div className="absolute inset-0 opacity-35 pointer-events-none">
              <ParticleStarCanvas activeIndex={activeIdx} />
            </div>

            <div className="relative z-10 flex items-center justify-between text-[13px] text-white/70">
              <span>{current.headline}</span>
              <span className="font-mono-tabular text-white">{current.code} / 06</span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={current.name}
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, transform: "translateY(14px) scale(0.96)" }
                }
                animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, transform: "translateY(-10px) scale(0.96)" }
                }
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 grid grid-cols-3 gap-3 sm:gap-4 my-8"
              >
                {current.cards.map((card, i) => (
                  <div
                    key={card.title}
                    style={{
                      transform:
                        i === 1
                          ? "translateY(-12px)"
                          : i === 2
                          ? "translateY(8px)"
                          : "translateY(0px)",
                    }}
                    className={`aspect-[3/4] rounded-[12px] p-3.5 sm:p-4 flex flex-col justify-between border backdrop-blur-md ${
                      card.light
                        ? "bg-white text-[#1D1D1F] border-white"
                        : "bg-[#141418]/90 text-white border-white/15"
                    }`}
                  >
                    <span
                      className={`text-[11px] font-medium ${
                        card.light ? "text-[#6E6E73]" : "text-white/60"
                      }`}
                    >
                      {card.title}
                    </span>
                    <p className="text-[18px] sm:text-[22px] font-medium font-mono-tabular tracking-[-0.02em]">
                      {card.stat}
                    </p>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>

            <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/10 text-[12px] font-mono-tabular text-white/55">
              <span>DAYOS Engine · {current.name}</span>
              <span>Scroll or hover to cycle</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
