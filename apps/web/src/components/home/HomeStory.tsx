"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const BEATS = [
  {
    time: "06:40",
    label: "The page opens",
    body:
      "Attendance, deadlines, and the balance you woke up with are already written down. Nothing to import, nothing to refresh.",
    meta: "4 tasks · 1 lecture · ₹48,729",
  },
  {
    time: "09:00",
    label: "Classes write themselves in",
    body:
      "Your timetable is a record, not a screenshot. Move a lecture and the study block after it moves too.",
    meta: "Room 204 · 09:00–10:00",
  },
  {
    time: "13:20",
    label: "Money settles without a sheet",
    body:
      "Split the server bill, log the UPI payment, and the Khata balance updates on both devices before you close the tab.",
    meta: "₹2,640 settled with Ralph",
  },
  {
    time: "21:45",
    label: "The day closes itself",
    body:
      "What is done is struck through. What is left is carried to tomorrow with the same context it had this morning.",
    meta: "3 of 4 closed",
  },
];

export function HomeStory() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  // Plain scroll maths: one rect read per scroll event, state changes only
  // when the active beat changes. Cheaper and steadier than a scroll spring.
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => {
      const rect = element.getBoundingClientRect();
      const start = window.innerHeight * 0.75;
      const span = Math.max(rect.height - window.innerHeight * 0.25, 1);
      const value = Math.min(1, Math.max(0, (start - rect.top) / span));
      setProgress(value);
      setIndex(
        Math.min(BEATS.length - 1, Math.max(0, Math.floor(value * BEATS.length)))
      );
    };

    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const beat = BEATS[index];

  return (
    <section id="story" className="border-t border-[var(--hairline)]">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div ref={ref} className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Sticky readout */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start py-12 lg:py-24">
            <p className="ledger-mono text-[11px] text-[var(--ink-faint)]">
              A day in the system
            </p>

            <div className="mt-6 flex items-baseline gap-3">
              <div className="relative overflow-hidden h-[64px] sm:h-[76px]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={beat.time}
                    initial={reduced ? false : { y: "70%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={reduced ? {} : { y: "-45%", opacity: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 30 }}
                    className="display block text-[60px] sm:text-[72px] leading-[1] tracking-[-0.05em] tabular-nums"
                  >
                    {beat.time}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="ledger-mono text-[11px] text-[var(--ink-faint)]">
                IST
              </span>
            </div>

            <div className="mt-2 h-[38px] overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p
                  key={beat.label}
                  initial={reduced ? false : { y: 16, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reduced ? {} : { y: -16, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                  className="text-[17px] text-[var(--ink)]"
                >
                  {beat.label}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* progress rail */}
            <div className="mt-8 flex items-center gap-4 max-w-[22rem]">
              <div className="relative h-px flex-1 bg-[var(--hairline)]">
                <div
                  style={{ transform: `scaleX(${reduced ? 1 : progress})` }}
                  className="absolute inset-0 origin-left bg-[var(--ink)] transition-transform duration-150 ease-out"
                />
              </div>
              <span className="ledger-mono text-[11px] text-[var(--ink-faint)]">
                {String(index + 1).padStart(2, "0")} / {BEATS.length}
              </span>
            </div>
          </div>

          {/* Story beats */}
          <div className="lg:col-span-7 py-12 lg:py-20">
            {BEATS.map((entry, i) => {
              const active = i === index;
              return (
                <button
                  key={entry.time}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-current={active ? "step" : undefined}
                  className="block w-full text-left border-t border-[var(--hairline)] py-10 lg:py-14 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--signal)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper)]"
                >
                  <div className="flex items-baseline justify-between gap-6">
                    <span
                      className={`ledger-mono text-[11px] transition-colors duration-300 ${
                        active ? "text-[var(--signal)]" : "text-[var(--ink-faint)]"
                      }`}
                    >
                      {entry.time}
                    </span>
                    <span className="ledger-mono text-[10px] text-[var(--ink-faint)]">
                      {entry.meta}
                    </span>
                  </div>

                  <h3
                    className={`display mt-4 text-[28px] sm:text-[38px] leading-[1.06] tracking-[-0.04em] transition-colors duration-300 ${
                      active ? "text-[var(--ink)]" : "text-[var(--ink-faint)]"
                    }`}
                  >
                    {entry.label}
                  </h3>

                  <motion.p
                    animate={{
                      opacity: active ? 1 : 0.55,
                      y: active || reduced ? 0 : 4,
                    }}
                    transition={{ type: "spring", stiffness: 220, damping: 30 }}
                    className="mt-3 max-w-[34rem] text-[15px] leading-[1.65] text-[var(--ink-soft)]"
                  >
                    {entry.body}
                  </motion.p>

                  <motion.div
                    animate={{ scaleX: active ? 1 : 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 34 }}
                    className="mt-6 h-px origin-left bg-[var(--signal)]"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
