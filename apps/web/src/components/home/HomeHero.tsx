"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const ORBIT_CARDS = [
  {
    title: "Khata",
    metric: "+₹8,500",
    sub: "Peer splits",
    bg: "linear-gradient(155deg, #1E293B 0%, #0F172A 100%)",
    accent: "#38BDF8",
  },
  {
    title: "College",
    metric: "88.3%",
    sub: "Attendance",
    bg: "linear-gradient(155deg, #7F1D1D 0%, #450A0A 100%)",
    accent: "#FCA5A5",
  },
  {
    title: "Sprint 14",
    metric: "26 tasks",
    sub: "Active queue",
    bg: "linear-gradient(155deg, #14532D 0%, #052E16 100%)",
    accent: "#86EFAC",
  },
  {
    title: "Android",
    metric: "15ms",
    sub: "Live sync",
    bg: "linear-gradient(155deg, #27272A 0%, #09090B 100%)",
    accent: "#E4E4E7",
  },
  {
    title: "Finance",
    metric: "₹48,729",
    sub: "Liquid",
    bg: "linear-gradient(155deg, #1E1B4B 0%, #0F0D2E 100%)",
    accent: "#A5B4FC",
  },
  {
    title: "Executive",
    metric: "10",
    sub: "AI Daemons",
    bg: "linear-gradient(155deg, #431407 0%, #1C0A00 100%)",
    accent: "#FDBA74",
  },
];

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

function AnimatedCounter({
  target,
  prefix = "",
  suffix = "",
  decimals = 0,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [val, setVal] = useState(shouldReduceMotion ? target : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setVal(target);
      return;
    }
    const start = performance.now();
    const duration = 900;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, shouldReduceMotion]);

  const formatted =
    decimals > 0
      ? val.toFixed(decimals)
      : Math.round(val).toLocaleString("en-IN");

  return (
    <span>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function HomeHero() {
  const shouldReduceMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: -ny * 6, y: nx * 8 });
  };

  return (
    <section
      id="top"
      className="bg-[var(--bg-canvas)] text-[var(--text-primary)] pt-12 pb-16 sm:pt-20 sm:pb-24 transition-colors duration-200"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        {/* Left 7 cols: Crisp High-Contrast Editorial Typography */}
        <div className="lg:col-span-7 space-y-8">
          <motion.div
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, clipPath: "inset(0 0 100% 0)" }
            }
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          >
            <h1 className="text-[46px] sm:text-[68px] lg:text-[84px] font-medium text-[var(--text-primary)] leading-[0.94] tracking-[-0.04em]">
              Designed for life.
              <br />
              <span className="inline-flex flex-wrap items-baseline gap-x-3 mt-1">
                <span>Now make it</span>
                <span className="inline-flex items-baseline text-[var(--text-muted)]">
                  (
                  <span className="inline-block h-[1.02em] overflow-hidden align-bottom text-[var(--text-primary)]">
                    <span className="block animate-word-cycle">
                      <span className="block h-[1.02em]">flow</span>
                      <span className="block h-[1.02em]">sync</span>
                      <span className="block h-[1.02em]">settle</span>
                      <span className="block h-[1.02em]">ship</span>
                      <span className="block h-[1.02em]">flow</span>
                    </span>
                  </span>
                  )
                </span>
              </span>
            </h1>
          </motion.div>

          <motion.div
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, transform: "translateY(12px)" }
            }
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT }}
            className="space-y-2 text-[16px] sm:text-[18px] leading-[1.45] max-w-[36rem]"
          >
            <p className="font-medium text-[var(--text-primary)]">
              DAYOS unifies university timetables, sprint boards, and Khata
              ledgers.
            </p>
            <p className="text-[var(--text-muted)] sm:pl-12">
              Live across your laptop dashboard and native Android companion.
            </p>
          </motion.div>

          <motion.div
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, transform: "translateY(12px)" }
            }
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            transition={{ duration: 0.55, delay: 0.2, ease: EASE_OUT }}
            className="flex flex-wrap items-center gap-3"
          >
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] text-[14px] font-medium btn-press btn-shine btn-arrow-group hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)]"
            >
              <span>Open DAYOS</span>
              <ArrowRight className="w-4 h-4 btn-arrow" strokeWidth={1.75} />
            </Link>

            <a
              href="#categories"
              className="inline-flex items-center h-11 px-6 rounded-full bg-[var(--bg-surface)] border border-[var(--border-card)] text-[var(--text-primary)] text-[14px] font-medium pm-caption-shadow btn-press btn-shine hover:bg-[var(--bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)]"
            >
              Explore modules
            </a>
          </motion.div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-[var(--border-subtle)]">
            <div>
              <dt className="text-[12px] text-[var(--text-muted)]">Active tasks</dt>
              <dd className="text-[20px] font-medium text-[var(--text-primary)] font-mono-tabular mt-0.5">
                <AnimatedCounter target={26} />
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--text-muted)]">Liquid balance</dt>
              <dd className="text-[20px] font-medium text-[var(--text-primary)] font-mono-tabular mt-0.5">
                <AnimatedCounter target={48729} prefix="₹" />
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--text-muted)]">Attendance</dt>
              <dd className="text-[20px] font-medium text-emerald-600 dark:text-emerald-400 font-mono-tabular mt-0.5">
                <AnimatedCounter target={88.3} suffix="%" decimals={1} />
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--text-muted)]">Local sync</dt>
              <dd className="text-[20px] font-medium text-[var(--text-primary)] font-mono-tabular mt-0.5">
                <AnimatedCounter target={15} suffix="ms" />
              </dd>
            </div>
          </dl>
        </div>

        {/* Right 5 cols: Real 3D Orbiting Card Stage */}
        <div className="lg:col-span-5">
          <div
            onPointerMove={onPointerMove}
            onPointerLeave={() => setTilt({ x: 0, y: 0 })}
            style={{ perspective: "1100px" }}
            className="relative rounded-[20px] bg-[#0B0B0D] border border-white/10 h-[380px] sm:h-[440px] flex items-center justify-center overflow-hidden shadow-[0_24px_64px_-20px_rgba(0,0,0,0.35)]"
          >
            <div className="absolute top-4 left-5 right-5 flex items-center justify-between text-[12px] font-mono-tabular text-white/55 z-10 pointer-events-none">
              <span>DAYOS 3D Stage</span>
              <span>6 Core Engines</span>
            </div>

            <motion.div
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      rotateX: -6 + tilt.x,
                      rotateY: tilt.y,
                    }
              }
              transition={{ type: "spring", stiffness: 100, damping: 22 }}
              style={{ transformStyle: "preserve-3d" }}
              className="relative w-full h-full flex items-center justify-center"
            >
              <motion.div
                animate={
                  shouldReduceMotion
                    ? undefined
                    : focusedIdx !== null
                    ? { rotateY: -(focusedIdx * (360 / ORBIT_CARDS.length)) }
                    : { rotateY: 360 }
                }
                transition={
                  focusedIdx !== null
                    ? { type: "spring", stiffness: 120, damping: 20 }
                    : {
                        repeat: Infinity,
                        duration: 24,
                        ease: "linear",
                      }
                }
                style={{ transformStyle: "preserve-3d" }}
                className="relative w-[136px] h-[182px] flex items-center justify-center"
              >
                {ORBIT_CARDS.map((card, i) => {
                  const angle = (i / ORBIT_CARDS.length) * 360;
                  return (
                    <div
                      key={card.title}
                      style={{
                        position: "absolute",
                        inset: 0,
                        transform: `rotateY(${angle}deg) translateZ(175px)`,
                        background: card.bg,
                        backfaceVisibility: "hidden",
                      }}
                      className="rounded-[12px] p-3.5 flex flex-col justify-between text-white border border-white/15 shadow-[0_18px_36px_-10px_rgba(0,0,0,0.5)]"
                    >
                      <div className="flex items-center justify-between text-[11px] text-white/70">
                        <span>{card.title}</span>
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: card.accent }}
                        />
                      </div>
                      <div>
                        <p className="text-[20px] font-medium leading-none tracking-[-0.03em] font-mono-tabular">
                          {card.metric}
                        </p>
                        <p className="text-[11px] text-white/60 mt-1">
                          {card.sub}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            </motion.div>

            <div className="absolute bottom-3.5 left-4 right-4 flex flex-wrap items-center justify-center gap-1.5 z-10">
              {ORBIT_CARDS.map((card, i) => {
                const active = focusedIdx === i;
                return (
                  <button
                    key={card.title}
                    type="button"
                    onClick={() => setFocusedIdx(active ? null : i)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors btn-press ${
                      active
                        ? "bg-white text-[#0B0B0D]"
                        : "bg-white/10 text-white/75 hover:bg-white/20"
                    }`}
                  >
                    {card.title}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
