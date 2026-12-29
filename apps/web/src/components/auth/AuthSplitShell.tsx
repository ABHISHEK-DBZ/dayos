"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Moon, ShieldCheck, Sun } from "lucide-react";
import { ParticleStarCanvas } from "@/components/home/ParticleStarCanvas";
import { QuietBot3D, BotMood } from "@/components/auth/QuietBot3D";
import { useTheme } from "@/components/ThemeProvider";
import { useAuth } from "@/components/AuthProvider";

interface AuthSplitShellProps {
  mode: "login" | "signup";
  headline: string;
  accentWord: string;
  subline: string;
  botMood?: BotMood;
  children: React.ReactNode;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const ACCENT_COLORS = ["#6EE7B7", "#7DD3FC", "#FDE68A", "#C4B5FD"];

export function AuthSplitShell({
  mode,
  headline,
  accentWord,
  subline,
  botMood = "idle",
  children,
}: AuthSplitShellProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { user, token, isLoading } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const [colorIdx, setColorIdx] = useState(0);

  useEffect(() => {
    if (!isLoading && token && user) {
      router.replace("/dashboard");
    }
  }, [isLoading, token, user, router]);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = setInterval(() => {
      setColorIdx((prev) => (prev + 1) % ACCENT_COLORS.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [shouldReduceMotion]);

  const headlineWords = headline.split(" ");

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] grid grid-cols-1 lg:grid-cols-12 transition-colors duration-200">
      {/* Left 6 cols: Animated 3D Particle, Color-Shifting Text & Cursor-Tracking 3D Bot */}
      <div className="hidden lg:flex lg:col-span-6 relative bg-[#0B0B0D] text-[#F5F5F7] flex-col justify-between p-10 xl:p-14 overflow-hidden border-r border-white/10">
        <div className="absolute inset-0 opacity-40 pointer-events-none">
          <ParticleStarCanvas activeIndex={mode === "login" ? 0 : 4} />
        </div>

        {/* Top Brand */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-white hover:opacity-85 transition-opacity"
          >
            <span className="w-8 h-8 rounded-[8px] bg-white text-[#0B0B0D] flex items-center justify-center font-mono-tabular text-[13px] font-bold">
              D
            </span>
            <span className="text-[16px] font-semibold tracking-[-0.01em]">
              DAYOS
            </span>
          </Link>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[11px] font-mono-tabular text-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>PBKDF2 · JWT</span>
          </span>
        </div>

        {/* Center: Word-by-Word Kinetic Text + Color Transition + 3D Quiet Bot */}
        <div className="relative z-10 space-y-6 my-auto">
          <div className="space-y-3">
            <h2 className="text-[38px] xl:text-[48px] font-medium leading-[1.0] tracking-[-0.035em] text-white max-w-[15ch]">
              {headlineWords.map((word, idx) => (
                <motion.span
                  key={`${word}-${idx}`}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, transform: "translateY(14px)" }
                  }
                  animate={{ opacity: 1, transform: "translateY(0px)" }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.06,
                    ease: EASE_OUT,
                  }}
                  className="inline-block mr-2.5"
                >
                  {word}
                </motion.span>
              ))}
              <motion.span
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { color: ACCENT_COLORS[colorIdx] }
                }
                transition={{ duration: 0.8, ease: "easeInOut" }}
                className="inline-block font-display-serif italic font-normal"
              >
                {accentWord}
              </motion.span>
            </h2>
            <p className="text-[15px] text-white/65 max-w-[36ch] leading-[1.5]">
              {subline}
            </p>
          </div>

          {/* Transparent Cursor-Following 3D Quiet Bot */}
          <div className="max-w-[420px]">
            <QuietBot3D mood={botMood} />
          </div>
        </div>

        {/* Bottom Note */}
        <div className="relative z-10 flex items-center justify-between text-[12px] font-mono-tabular text-white/45">
          <span>Laptop + Android Companion</span>
          <span>Port 8000</span>
        </div>
      </div>

      {/* Right 6 cols: Interactive Auth Form Stage */}
      <div className="lg:col-span-6 flex flex-col justify-between px-5 py-8 sm:px-10">
        <header className="max-w-[440px] w-full mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="lg:hidden inline-flex items-center gap-2.5 text-[var(--text-primary)]"
          >
            <span className="w-7 h-7 rounded-[6px] bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center font-mono-tabular text-[13px] font-semibold">
              D
            </span>
            <span className="text-[16px] font-semibold tracking-[-0.01em]">
              DAYOS
            </span>
          </Link>

          <div className="inline-flex p-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-card)] pm-caption-shadow">
            <Link
              href="/login"
              className={`relative px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                mode === "login"
                  ? "text-[var(--bg-canvas)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {mode === "login" && (
                <motion.span
                  layoutId="auth-mode-pill"
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 320, damping: 28 }
                  }
                  className="absolute inset-0 rounded-full bg-[var(--text-primary)]"
                />
              )}
              <span className="relative z-10">Sign in</span>
            </Link>

            <Link
              href="/signup"
              className={`relative px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                mode === "signup"
                  ? "text-[var(--bg-canvas)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {mode === "signup" && (
                <motion.span
                  layoutId="auth-mode-pill"
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 320, damping: 28 }
                  }
                  className="absolute inset-0 rounded-full bg-[var(--text-primary)]"
                />
              )}
              <span className="relative z-10">Create account</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-full bg-[var(--bg-surface)] border border-[var(--border-card)] flex items-center justify-center text-[var(--text-primary)] btn-press"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" strokeWidth={1.75} />
            ) : (
              <Moon className="w-4 h-4" strokeWidth={1.75} />
            )}
          </button>
        </header>

        <main className="w-full max-w-[440px] mx-auto my-auto py-10">
          <motion.div
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, transform: "translateY(18px)" }
            }
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
          >
            {children}
          </motion.div>
        </main>

        <footer className="max-w-[440px] w-full mx-auto text-[12px] text-[var(--text-muted)] flex items-center justify-between">
          <span>DAYOS Executive OS</span>
          <Link href="/" className="hover:text-[var(--text-primary)] transition-colors">
            Back to home
          </Link>
        </footer>
      </div>
    </div>
  );
}
