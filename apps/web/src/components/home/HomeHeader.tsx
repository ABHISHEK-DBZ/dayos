"use client";

import Link from "next/link";
import { ArrowRight, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { useAuth } from "@/components/AuthProvider";

export function HomeHeader() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <header className="sticky top-4 z-50 max-w-7xl mx-auto px-4 sm:px-6">
      <nav
        aria-label="Primary"
        className="bg-[#13141A] text-white rounded-full px-5 py-3 shadow-xl flex items-center justify-between border border-white/10 backdrop-blur-md"
      >
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#13141A] font-bold text-sm tracking-wider shadow-sm transition-transform group-hover:scale-105">
              D
            </div>
            <span className="font-extrabold text-lg tracking-tight">DAYOS</span>
          </Link>

          <div className="hidden md:flex items-center gap-1 text-xs font-medium text-white/70">
            <a
              href="#devices"
              className="px-3 py-1.5 rounded-full hover:text-white hover:bg-white/10 transition-colors"
            >
              Laptop &amp; Android
            </a>
            <a
              href="#categories"
              className="px-3 py-1.5 rounded-full hover:text-white hover:bg-white/10 transition-colors"
            >
              Modules
            </a>
            <a
              href="#agents"
              className="px-3 py-1.5 rounded-full hover:text-white hover:bg-white/10 transition-colors"
            >
              AI Agents
            </a>
            <a
              href="#workspace"
              className="px-3 py-1.5 rounded-full hover:text-white hover:bg-white/10 transition-colors"
            >
              Executive OS
            </a>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            aria-label="Toggle theme"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/90 transition-colors text-xs"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <Link
            href={user ? "/dashboard" : "/login"}
            className="text-xs font-semibold text-white/80 hover:text-white hidden sm:inline-block px-3 py-1.5"
          >
            {user ? "Workspace" : "Sign In"}
          </Link>

          <Link
            href={user ? "/dashboard" : "/login"}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#13141A] text-xs font-bold shadow-md hover:bg-white/90 btn-press btn-shine btn-arrow-group"
          >
            <span>{user ? "Open Dashboard" : "Launch DAYOS"}</span>
            <ArrowRight className="w-3.5 h-3.5 btn-arrow" />
          </Link>
        </div>
      </nav>
    </header>
  );
}
