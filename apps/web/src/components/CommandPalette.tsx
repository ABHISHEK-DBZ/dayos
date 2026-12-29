"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Calendar,
  CheckSquare,
  Wallet,
  Bot,
  Mail,
  GraduationCap,
  Trophy,
  Zap,
  ArrowRight,
  Sparkles,
  Command,
  Receipt,
  FileText,
} from "lucide-react";

interface CommandItem {
  id: string;
  title: string;
  category: string;
  shortcut?: string;
  icon: any;
  action: () => void;
}

export function CommandPalette({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const commands: CommandItem[] = [
    {
      id: "ai_plan",
      title: "Plan my day with AI Executive",
      category: "AI Executive",
      icon: Sparkles,
      shortcut: "↵",
      action: () => {
        router.push("/dashboard/ai-executive");
        onClose();
      },
    },
    {
      id: "khata_view",
      title: "Open Khata Book & Peer Settlements",
      category: "Finance",
      icon: Receipt,
      action: () => {
        router.push("/dashboard/khata");
        onClose();
      },
    },
    {
      id: "finance_view",
      title: "View Financial Overview & Cards",
      category: "Finance",
      icon: Wallet,
      action: () => {
        router.push("/dashboard/finance");
        onClose();
      },
    },
    {
      id: "new_task",
      title: "Create sprint task",
      category: "Tasks",
      icon: CheckSquare,
      action: () => {
        router.push("/dashboard/tasks");
        onClose();
      },
    },
    {
      id: "calendar_view",
      title: "Open Calendar & Timetable",
      category: "Calendar",
      icon: Calendar,
      action: () => {
        router.push("/dashboard/calendar");
        onClose();
      },
    },
    {
      id: "inbox_view",
      title: "Check unread priority emails",
      category: "Inbox",
      icon: Mail,
      action: () => {
        router.push("/dashboard/inbox");
        onClose();
      },
    },
    {
      id: "college_view",
      title: "Open College & Academic manager",
      category: "College",
      icon: GraduationCap,
      action: () => {
        router.push("/dashboard/college");
        onClose();
      },
    },
    {
      id: "hack_view",
      title: "Flip the Switch Hackathon deliverables",
      category: "Hackathons",
      icon: Trophy,
      action: () => {
        router.push("/dashboard/hackathons");
        onClose();
      },
    },
    {
      id: "docs_view",
      title: "Browse Documents & RFCs",
      category: "Documents",
      icon: FileText,
      action: () => {
        router.push("/dashboard/documents");
        onClose();
      },
    },
  ];

  const filtered = commands.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-xl rounded-3xl bg-white dark:bg-charcoal-850 border border-slate-200 dark:border-white/10 shadow-floating overflow-hidden flex flex-col text-[var(--text-primary)]">
        {/* Input Bar */}
        <div className="flex items-center px-5 py-4 border-b border-slate-100 dark:border-white/5 gap-3">
          <Search className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search workspace... (Esc to exit)"
            className="w-full bg-transparent text-sm placeholder-slate-400 focus:outline-none font-medium"
          />
          <kbd className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-charcoal-700 text-[10px] text-slate-500 font-mono font-bold">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="p-2 max-h-80 overflow-y-auto space-y-1">
          {filtered.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={item.action}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-charcoal-750 text-left group transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/40 flex items-center justify-center text-purple-700 dark:text-purple-300">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                      {item.title}
                    </div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-0.5">
                      {item.category}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400 group-hover:text-[var(--text-primary)]">
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-8 text-center text-xs text-slate-400">
              No matching commands found.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 bg-slate-50 dark:bg-charcoal-900 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5 font-medium">
            <Command className="w-3 h-3" />
            <span>Navigation & Quick Execution</span>
          </div>
          <span className="font-semibold">DAYOS Command Engine</span>
        </div>
      </div>
    </div>
  );
}
