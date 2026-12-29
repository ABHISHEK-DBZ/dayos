"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { BotMood } from "@/components/auth/QuietBot3D";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState<"none" | "email" | "password">("none");

  const fillCount = [email.trim().length > 2, password.length > 0].filter(Boolean).length;
  const fillPct = (fillCount / 2) * 100;

  const botMood: BotMood = submitting
    ? "submitting"
    : focusedField === "password"
    ? "password"
    : fillCount === 2
    ? "happy"
    : focusedField === "email"
    ? "email"
    : fillCount === 0
    ? "sad"
    : "idle";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitShell
      mode="login"
      headline="Your day, unified in"
      accentWord="one surface."
      subline="Sign in to access your tasks, Khata peer ledger, college attendance, and AI Executive."
      botMood={botMood}
    >
      <div className="rounded-[20px] bg-[var(--bg-surface)] border border-[var(--border-card)] p-6 sm:p-8 pm-caption-shadow space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-[28px] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
            Sign in to DAYOS
          </h1>
          <p className="text-[14px] text-[var(--text-muted)]">
            Enter your credentials to unlock your workspace.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-[10px] border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-[13px] text-red-700 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block text-[13px] font-medium text-[var(--text-secondary)]"
            >
              Email
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField("none")}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 pl-10 pr-3.5 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-shadow focus:outline-none focus:ring-2 focus:ring-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-[13px] font-medium text-[var(--text-secondary)]"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField("none")}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-11 pl-10 pr-10 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-shadow focus:outline-none focus:ring-2 focus:ring-[var(--text-primary)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="relative w-full h-11 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-card)] text-[var(--text-primary)] text-[14px] font-medium inline-flex items-center justify-center gap-2 overflow-hidden btn-press btn-shine btn-arrow-group disabled:opacity-50"
          >
            <span
              className="absolute inset-y-0 left-0 bg-[var(--text-primary)] transition-[width] duration-300 ease-out"
              style={{ width: `${fillPct}%` }}
            />
            <span
              className={`relative z-10 inline-flex items-center gap-2 transition-colors duration-200 ${
                fillPct >= 60 ? "text-[var(--bg-canvas)]" : "text-[var(--text-primary)]"
              }`}
            >
              <span>{submitting ? "Signing in..." : "Sign in"}</span>
              {!submitting && (
                <ArrowRight className="w-4 h-4 btn-arrow" strokeWidth={1.75} />
              )}
            </span>
          </button>
        </form>

        <p className="pt-4 border-t border-[var(--border-subtle)] text-[13px] text-[var(--text-muted)] text-center">
          New to DAYOS?{" "}
          <Link
            href="/signup"
            className="font-medium text-[var(--text-primary)] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </AuthSplitShell>
  );
}
