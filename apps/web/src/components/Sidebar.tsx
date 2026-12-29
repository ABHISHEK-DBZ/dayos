"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Bot,
  Calendar,
  CheckSquare,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  LucideIcon,
  Mail,
  Moon,
  Music,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Settings,
  Sun,
  Trophy,
  Users,
  Video,
  Wallet,
  Zap,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useAuth } from "./AuthProvider";
import { API_BASE } from "@/lib/api";
import { useRealtime } from "@/lib/realtime";

interface NavItem {
  id: string;
  name: string;
  href: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { id: "overview", name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { id: "ai", name: "AI Executive", href: "/dashboard/ai-executive", icon: Bot },
  { id: "calendar", name: "Calendar", href: "/dashboard/calendar", icon: Calendar },
  { id: "projects", name: "Projects", href: "/dashboard/projects", icon: FolderKanban },
  { id: "tasks", name: "Tasks", href: "/dashboard/tasks", icon: CheckSquare },
  { id: "inbox", name: "Inbox", href: "/dashboard/inbox", icon: Mail },
  { id: "meetings", name: "Meetings", href: "/dashboard/meetings", icon: Video },
  { id: "contacts", name: "Contacts", href: "/dashboard/contacts", icon: Users },
  { id: "finance", name: "Finance", href: "/dashboard/finance", icon: Wallet },
  { id: "khata", name: "Khata Book", href: "/dashboard/khata", icon: Receipt },
  { id: "college", name: "College", href: "/dashboard/college", icon: GraduationCap },
  { id: "hackathons", name: "Hackathons", href: "/dashboard/hackathons", icon: Trophy },
  { id: "documents", name: "Documents", href: "/dashboard/documents", icon: FileText },
  { id: "automations", name: "Automations", href: "/dashboard/automations", icon: Zap },
  { id: "music", name: "Music", href: "/dashboard/music", icon: Music },
  { id: "settings", name: "Settings", href: "/dashboard/settings", icon: Settings },
];

function getInitials(name?: string | null): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  // Pre-warm all 15 module routes in parallel batches for instant navigation
  useEffect(() => {
    let idx = 0;
    const timer = window.setInterval(() => {
      if (idx >= NAV_ITEMS.length) {
        window.clearInterval(timer);
        return;
      }
      NAV_ITEMS.slice(idx, idx + 4).forEach((item) => router.prefetch(item.href));
      idx += 4;
    }, 25);
    return () => window.clearInterval(timer);
  }, [router]);

  const loadUnread = useCallback(() => {
    const token =
      typeof window !== "undefined"
        ? window.sessionStorage.getItem("dayos_access_token")
        : null;
    if (!token) return;
    fetch(`${API_BASE}/api/v1/inbox?unread_only=true`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setUnreadCount(data.length);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadUnread();
  }, [loadUnread]);

  useRealtime((path) => {
    if (path.includes("/inbox")) loadUnread();
  });

  const initials = getInitials(user?.full_name);

  return (
    <aside
      className={`hidden md:flex h-screen sticky top-0 ${
        collapsed ? "w-[72px]" : "w-[72px] xl:w-60"
      } bg-[#121318] text-slate-300 flex-col py-4 select-none shrink-0 border-r border-white/10 z-40 transition-[width] duration-200`}
    >
      {/* Top Brand + Collapse Toggle */}
      <div
        className={`flex items-center px-3 mb-4 ${
          collapsed ? "justify-center" : "justify-center xl:justify-between"
        }`}
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-[8px]"
          title="DAYOS Home"
        >
          <img
            src="/logo.png"
            alt="DAYOS"
            className="w-8 h-8 rounded-[8px] object-contain bg-white p-0.5 shrink-0"
          />
          {!collapsed && (
            <span className="hidden xl:inline font-semibold text-[15px] tracking-tight">
              DAYOS
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden xl:flex w-7 h-7 rounded-[6px] text-slate-400 hover:text-white hover:bg-white/10 items-center justify-center transition-colors"
        >
          {collapsed ? (
            <PanelLeftOpen className="w-4 h-4" strokeWidth={1.75} />
          ) : (
            <PanelLeftClose className="w-4 h-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="Dashboard modules"
        className="flex-1 w-full flex flex-col space-y-0.5 overflow-y-auto px-2.5 py-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isRouteActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard" || pathname === "/dashboard/"
              : pathname.startsWith(item.href);
          const isActive = pendingHref ? pendingHref === item.href : isRouteActive;

          const showBadge = item.id === "inbox" && unreadCount > 0;

          return (
            <div
              key={item.id}
              className="relative w-full"
              onMouseEnter={() => {
                setHoveredId(item.id);
                router.prefetch(item.href);
              }}
              onMouseLeave={() => setHoveredId(null)}
            >
              <Link
                href={item.href}
                prefetch={true}
                onClick={() => {
                  if (!isRouteActive) setPendingHref(item.href);
                }}
                aria-current={isRouteActive ? "page" : undefined}
                className={`relative h-9 px-2.5 rounded-[8px] flex items-center ${
                  collapsed ? "justify-center" : "justify-center xl:justify-start"
                } gap-3 transition-colors duration-150 btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  isActive
                    ? "bg-white text-[#121318] font-medium"
                    : "text-slate-400 hover:text-white hover:bg-white/[0.08]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                {!collapsed && (
                  <span className="hidden xl:inline text-[13px] truncate flex-1">
                    {item.name}
                  </span>
                )}

                {showBadge && (
                  <span
                    className={`font-mono-tabular text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                      collapsed ? "hidden" : "hidden xl:inline-flex"
                    } ${
                      isActive
                        ? "bg-[#121318] text-white"
                        : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </Link>

              {/* Tooltip when collapsed or on md/lg */}
              <div
                className={`${
                  collapsed ? "block" : "xl:hidden"
                } absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1 rounded-[8px] bg-[#1E2028] text-white text-[12px] font-medium whitespace-nowrap shadow-lg pointer-events-none transition-opacity duration-150 z-50 border border-white/10 ${
                  hoveredId === item.id ? "opacity-100" : "opacity-0"
                }`}
              >
                {item.name}
                {showBadge ? ` (${unreadCount})` : ""}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom User & Theme Controls */}
      <div className="pt-3 mt-2 border-t border-white/10 px-2.5 space-y-2.5">
        <Link
          href="/dashboard/settings"
          className={`flex items-center gap-2.5 p-1.5 rounded-[10px] hover:bg-white/[0.06] transition-colors ${
            collapsed ? "justify-center" : "justify-center xl:justify-start"
          }`}
        >
          <span className="w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center font-mono-tabular text-[11px] font-semibold shrink-0">
            {initials}
          </span>
          {!collapsed && (
            <div className="hidden xl:block min-w-0">
              <p className="text-[12px] font-medium text-white truncate">
                {user?.full_name || "Workspace"}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {user?.email || "Session"}
              </p>
            </div>
          )}
        </Link>

        <div
          className={`grid gap-1.5 ${
            collapsed ? "grid-cols-1" : "grid-cols-1 xl:grid-cols-3"
          }`}
        >
          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="h-8 rounded-[8px] bg-white/[0.06] hover:bg-white/12 flex items-center justify-center text-slate-300 hover:text-white transition-colors btn-press"
          >
            {theme === "light" ? (
              <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
            ) : (
              <Sun className="w-3.5 h-3.5 text-amber-300" strokeWidth={1.75} />
            )}
          </button>

          <Link
            href="/dashboard/settings"
            aria-label="Settings"
            title="Settings"
            className="h-8 rounded-[8px] bg-white/[0.06] hover:bg-white/12 flex items-center justify-center text-slate-300 hover:text-white transition-colors btn-press"
          >
            <Settings className="w-3.5 h-3.5" strokeWidth={1.75} />
          </Link>

          <button
            type="button"
            onClick={logout}
            aria-label="Sign out"
            title="Sign out"
            className="h-8 rounded-[8px] bg-white/[0.06] hover:bg-red-500/20 flex items-center justify-center text-slate-300 hover:text-red-300 transition-colors btn-press"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </aside>
  );
}
