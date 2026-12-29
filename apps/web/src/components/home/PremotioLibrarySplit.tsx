"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const WALL_CARDS = [
  { label: "CS402 · Attendance", value: "88.3%", note: "3 classes safe margin", dark: true },
  { label: "Khata · Ralph", value: "+₹2,640", note: "Cloud server split", dark: false },
  { label: "Sprint 14 · Queue", value: "75%", note: "Release at 19:30", dark: false },
  { label: "AI Executive", value: "10 Agents", note: "1-click approval", dark: true },
  { label: "Liquid Balance", value: "₹48,729", note: "+14% vs last month", dark: true },
  { label: "Android Sync", value: "15ms", note: "SQLite live bridge", dark: false },
];

export function PremotioLibrarySplit() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="bg-[var(--bg-canvas)] text-[var(--text-primary)] py-20 sm:py-28 overflow-hidden border-t border-[var(--border-subtle)] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        {/* Left 6 cols: Angled 3D Poster Wall */}
        <div
          className="lg:col-span-6 lg:-ml-20"
          style={{ perspective: "1100px" }}
        >
          <motion.div
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, transform: "rotateY(16deg) rotateX(6deg) translateX(-24px)" }
            }
            whileInView={{
              opacity: 1,
              transform: "rotateY(12deg) rotateX(4deg) translateX(0px)",
            }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-2 sm:grid-cols-3 gap-4"
          >
            {WALL_CARDS.map((card, idx) => (
              <motion.div
                key={card.label}
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, transform: "translateY(16px)" }
                }
                whileInView={{ opacity: 1, transform: "translateY(0px)" }}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { y: -6, scale: 1.03 }
                }
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  type: "spring",
                  stiffness: 220,
                  damping: 20,
                  delay: idx * 0.05,
                }}
                className={`aspect-[3/4] rounded-[14px] p-4 flex flex-col justify-between border cursor-default ${
                  card.dark
                    ? "bg-[#141417] text-[#F5F5F7] border-white/15 shadow-[0_20px_40px_-16px_rgba(0,0,0,0.4)]"
                    : "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-card)] pm-caption-shadow"
                }`}
              >
                <span
                  className={`text-[12px] font-medium ${
                    card.dark ? "text-white/60" : "text-[var(--text-muted)]"
                  }`}
                >
                  {card.label}
                </span>

                <div>
                  <p className="text-[24px] sm:text-[28px] font-medium leading-none tracking-[-0.03em] font-mono-tabular">
                    {card.value}
                  </p>
                  <p
                    className={`text-[12px] mt-1.5 ${
                      card.dark ? "text-white/55" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {card.note}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Right 6 cols: Editorial Headline + Staggered Copy */}
        <div className="lg:col-span-6 space-y-8">
          <h2 className="text-[44px] sm:text-[64px] lg:text-[78px] font-medium leading-[0.94] tracking-[-0.04em] text-[var(--text-primary)]">
            Start with one brain.
          </h2>

          <div className="space-y-3 text-[16px] font-medium leading-[1.4]">
            <p className="max-w-[20rem] text-[var(--text-primary)]">
              Every lecture, sprint task, and shared flat expense shares one
              schema.
            </p>
            <p className="max-w-[20rem] sm:ml-[6rem] text-[var(--text-muted)]">
              Update a deadline on your laptop and watch Android respond in
              real time.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] text-[14px] font-medium btn-press btn-shine btn-arrow-group hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)]"
          >
            <span>Explore presets</span>
            <ArrowRight className="w-4 h-4 btn-arrow" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </section>
  );
}
