"use client";

import { useRef } from "react";
import { motion, MotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";

interface WordSpec {
  text: string;
  colorClass?: string;
}

const STATEMENT: WordSpec[] = [
  { text: "Your" },
  { text: "classes,", colorClass: "text-rose-500 dark:text-rose-400" },
  { text: "sprints,", colorClass: "text-sky-600 dark:text-sky-400" },
  { text: "and" },
  { text: "Khata" },
  { text: "finances", colorClass: "text-emerald-600 dark:text-emerald-400" },
  { text: "move" },
  { text: "together" },
  { text: "in" },
  { text: "one" },
  { text: "living" },
  { text: "timeline." },
];

const BROLL_ROW_1 = [
  { tag: "College", title: "CS402 · 88.3% Safe", sub: "Room 408 · 09:00" },
  { tag: "Khata", title: "Ralph · +₹2,640", sub: "WhatsApp draft ready" },
  { tag: "Sprint 14", title: "26 Active Tasks", sub: "Release window 19:30" },
  { tag: "Android", title: "Voice Capture", sub: "15ms SQLite sync" },
  { tag: "Finance", title: "₹48,729 Liquid", sub: "+14% vs last month" },
];

const BROLL_ROW_2 = [
  { tag: "AI Executive", title: "10 Specialist Agents", sub: "1-click human gate" },
  { tag: "Calendar", title: "0 Conflicts", sub: "Auto-rebalanced" },
  { tag: "Hackathon", title: "Pitch Deck Ready", sub: "Jury walkthrough" },
  { tag: "Automations", title: "6 Live Rules", sub: "Attendance & rent" },
  { tag: "Khata", title: "Lucie · +₹3,460", sub: "Flat groceries split" },
];

function ColorWord({
  word,
  colorClass,
  progress,
  range,
}: {
  word: string;
  colorClass?: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className={colorClass ?? "text-[var(--text-primary)]"}
    >
      {word}{" "}
    </motion.span>
  );
}

export function ScrollColorStory() {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const row1X = useTransform(scrollYProgress, [0, 1], ["4%", "-18%"]);
  const row2X = useTransform(scrollYProgress, [0, 1], ["-18%", "4%"]);

  return (
    <section
      ref={ref}
      className="bg-[var(--bg-canvas)] text-[var(--text-primary)] py-20 sm:py-28 border-t border-[var(--border-subtle)] overflow-hidden transition-colors duration-200"
    >
      {/* Scroll-Driven Color Word Reveal */}
      <div className="max-w-[1100px] mx-auto px-5 sm:px-10 text-center mb-16 sm:mb-24">
        <p className="text-[32px] sm:text-[52px] lg:text-[66px] font-medium leading-[1.06] tracking-[-0.035em]">
          {shouldReduceMotion
            ? STATEMENT.map((w, i) => (
                <span key={i} className={w.colorClass ?? "text-[var(--text-primary)]"}>
                  {w.text}{" "}
                </span>
              ))
            : STATEMENT.map((w, i) => {
                const start = 0.1 + (i / STATEMENT.length) * 0.45;
                const end = Math.min(0.75, start + 0.12);
                return (
                  <ColorWord
                    key={i}
                    word={w.text}
                    colorClass={w.colorClass}
                    progress={scrollYProgress}
                    range={[start, end]}
                  />
                );
              })}
        </p>
      </div>

      {/* Dual-Direction B-Roll Kinetic Filmstrip */}
      <div className="space-y-4">
        <motion.div
          style={shouldReduceMotion ? undefined : { x: row1X }}
          className="flex gap-4 w-max px-5"
        >
          {[...BROLL_ROW_1, ...BROLL_ROW_1].map((item, i) => (
            <div
              key={`${item.title}-${i}`}
              className="w-[240px] sm:w-[280px] rounded-[14px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-4 pm-caption-shadow shrink-0 transition-transform duration-200 hover:-translate-y-1"
            >
              <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                {item.tag}
              </span>
              <p className="text-[16px] font-semibold text-[var(--text-primary)] mt-1">
                {item.title}
              </p>
              <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
                {item.sub}
              </p>
            </div>
          ))}
        </motion.div>

        <motion.div
          style={shouldReduceMotion ? undefined : { x: row2X }}
          className="flex gap-4 w-max px-5"
        >
          {[...BROLL_ROW_2, ...BROLL_ROW_2].map((item, i) => (
            <div
              key={`${item.title}-${i}`}
              className="w-[240px] sm:w-[280px] rounded-[14px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-4 pm-caption-shadow shrink-0 transition-transform duration-200 hover:-translate-y-1"
            >
              <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                {item.tag}
              </span>
              <p className="text-[16px] font-semibold text-[var(--text-primary)] mt-1">
                {item.title}
              </p>
              <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
                {item.sub}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
