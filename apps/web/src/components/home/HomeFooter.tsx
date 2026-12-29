"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const PRODUCT_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/ai-executive", label: "AI Executive" },
  { href: "/dashboard/automations", label: "Automations" },
];

const MODULE_LINKS = [
  { href: "/dashboard/finance", label: "Finance" },
  { href: "/dashboard/khata", label: "Khata Book" },
  { href: "/dashboard/college", label: "College" },
];

const SYSTEM_LINKS = [
  { href: "/dashboard/projects", label: "Sprint Flow" },
  { href: "/dashboard/tasks", label: "Tasks" },
  { href: "/dashboard/settings", label: "Settings" },
];

const TYPEWRITER_TARGET = "Motion ready before you are.";
const WORDMARK_LETTERS = ["d", "a", "y", "o", "s"];
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function HomeFooter() {
  const shouldReduceMotion = useReducedMotion();
  const footerRef = useRef<HTMLElement>(null);
  const inView = useInView(footerRef, { once: true, amount: 0.25 });
  const [typedCount, setTypedCount] = useState(
    shouldReduceMotion ? TYPEWRITER_TARGET.length : 0
  );

  useEffect(() => {
    if (!inView || shouldReduceMotion) {
      if (shouldReduceMotion) setTypedCount(TYPEWRITER_TARGET.length);
      return;
    }
    let current = 0;
    const timer = setInterval(() => {
      current += 1;
      setTypedCount(current);
      if (current >= TYPEWRITER_TARGET.length) {
        clearInterval(timer);
      }
    }, 42);
    return () => clearInterval(timer);
  }, [inView, shouldReduceMotion]);

  return (
    <>
      {/* Premotio Final CTA Section */}
      <section className="bg-[var(--bg-canvas)] text-[var(--text-primary)] py-24 sm:py-32 border-t border-[var(--border-subtle)] text-center px-5 sm:px-16 transition-colors duration-200 overflow-hidden">
        <motion.div
          initial={
            shouldReduceMotion
              ? false
              : { opacity: 0, transform: "translateY(28px)" }
          }
          whileInView={{ opacity: 1, transform: "translateY(0px)" }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: EASE_OUT }}
          className="max-w-[54rem] mx-auto space-y-6"
        >
          <h2 className="text-[48px] sm:text-[76px] lg:text-[96px] font-medium leading-[0.92] tracking-[-0.04em]">
            Put your day in.
            <br />
            <span className="inline-flex items-baseline gap-2">
              <span>See how it</span>
              <span className="text-emerald-600 dark:text-emerald-400">
                (flows).
              </span>
            </span>
          </h2>

          <p className="text-[16px] font-medium text-[var(--text-muted)] max-w-[26rem] mx-auto leading-[1.45]">
            All 15 modules—from Khata Book to College attendance—run directly
            against your local database.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] text-[14px] font-medium btn-press btn-shine btn-arrow-group hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)]"
            >
              <span>Start creating</span>
              <ArrowRight className="w-4 h-4 btn-arrow" strokeWidth={1.75} />
            </Link>

            <a
              href="#categories"
              className="inline-flex items-center h-11 px-6 rounded-full bg-[var(--bg-surface)] border border-[var(--border-card)] text-[var(--text-primary)] text-[14px] font-medium pm-caption-shadow btn-press btn-shine hover:bg-[var(--bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)]"
            >
              Explore modules
            </a>
          </div>
        </motion.div>
      </section>

      {/* Premotio Full-Bleed #000000 Footer with Typewriter & Animated Logo Lockup */}
      <footer
        ref={footerRef}
        className="bg-[#000000] text-[#F5F5F7] pt-16 sm:pt-24 pb-8 px-5 sm:px-16 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-6 space-y-6">
              <h2 className="text-[36px] sm:text-[52px] font-medium leading-[1.0] tracking-[-0.03em] max-w-[12ch] min-h-[2.1em]">
                {TYPEWRITER_TARGET.slice(0, typedCount)}
                {!shouldReduceMotion && typedCount < TYPEWRITER_TARGET.length && (
                  <span className="inline-block w-[3px] h-[0.9em] bg-emerald-400 ml-1 align-middle animate-pulse" />
                )}
              </h2>

              <div>
                <a
                  href="mailto:hello@dayos.local"
                  className="text-[15px] font-medium text-[#F5F5F7] pm-dashed-link hover:text-emerald-400 transition-colors"
                >
                  hello@dayos.local
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-3 gap-6 text-[14px]">
              <div className="space-y-3">
                <p className="text-[#98989D] font-medium">Product</p>
                <ul className="space-y-2">
                  {PRODUCT_LINKS.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="hover:text-emerald-400 transition-colors">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <p className="text-[#98989D] font-medium">Modules</p>
                <ul className="space-y-2">
                  {MODULE_LINKS.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="hover:text-emerald-400 transition-colors">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <p className="text-[#98989D] font-medium">System</p>
                <ul className="space-y-2">
                  {SYSTEM_LINKS.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="hover:text-emerald-400 transition-colors">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Animated 3D Squircle Mark + Staggered Letter-by-Letter Wordmark */}
          <div className="pt-8 border-t border-[#2C2C2E] flex items-center justify-between gap-6 select-none overflow-hidden">
            <motion.div
              initial={
                shouldReduceMotion
                  ? false
                  : { opacity: 0, transform: "rotateY(-35deg) scale(0.88)" }
              }
              whileInView={{ opacity: 1, transform: "rotateY(0deg) scale(1)" }}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { rotateY: 18, rotateX: -10, scale: 1.04 }
              }
              viewport={{ once: true, amount: 0.3 }}
              transition={{ type: "spring", stiffness: 160, damping: 18 }}
              style={{ transformStyle: "preserve-3d" }}
              className="w-[18%] min-w-[64px] max-w-[180px] aspect-square rounded-[24%] bg-[#F5F5F7] text-[#000000] flex items-center justify-center font-mono-tabular font-semibold text-[clamp(2rem,6vw,5.5rem)] shrink-0 cursor-pointer shadow-[0_18px_40px_-10px_rgba(255,255,255,0.2)]"
            >
              D
            </motion.div>

            <p className="flex text-[clamp(4rem,18vw,16rem)] font-medium leading-[0.82] tracking-[-0.055em] text-[#F5F5F7]">
              {WORDMARK_LETTERS.map((char, idx) => (
                <motion.span
                  key={idx}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, transform: "translateY(48px)" }
                  }
                  whileInView={{ opacity: 1, transform: "translateY(0px)" }}
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : { transform: "translateY(-10px)", color: "#34D399" }
                  }
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.055,
                    ease: EASE_OUT,
                  }}
                  className="inline-block cursor-default"
                >
                  {char}
                </motion.span>
              ))}
            </p>
          </div>

          <div className="pt-4 border-t border-[#2C2C2E] flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#98989D]">
            <span>© 2026 DAYOS</span>
            <span className="font-mono-tabular text-emerald-400">
              Local Engine Active · Port 8000
            </span>
            <span>Laptop + Android OS</span>
          </div>
        </div>
      </footer>
    </>
  );
}
