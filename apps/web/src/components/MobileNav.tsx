"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  CheckSquare,
  LayoutDashboard,
  Receipt,
  Wallet,
} from "lucide-react";

const ITEMS = [
  { href: "/dashboard", label: "Today", icon: LayoutDashboard },
  { href: "/dashboard/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/dashboard/ai-executive", label: "Assist", icon: Bot },
  { href: "/dashboard/finance", label: "Money", icon: Wallet },
  { href: "/dashboard/khata", label: "Khata", icon: Receipt },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Sections"
      className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-charcoal-900/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex items-stretch">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 min-h-[56px] text-[10px] font-semibold transition-colors ${
                  active
                    ? "text-purple-600 dark:text-purple-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.2 : 1.7} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
