"use client";

import { API_BASE, fetchFromApi } from "@/lib/api";
import { useRealtime } from "@/lib/realtime";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Receipt,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Check,
  Send,
  Calendar,
  Share2,
  Clock,
  Sparkles,
  Search,
} from "lucide-react";

interface KhataRecord {
  id: string;
  name: string;
  direction: "LENT" | "BORROWED";
  amount: number;
  notes: string;
  settled: number;
  dueDate: string;
  phone?: string;
}

export default function KhataBookPage() {
  const [filter, setFilter] = useState<"ALL" | "LENT" | "BORROWED">("ALL");
  const [search, setSearch] = useState("");
  const [records, setRecords] = useState<KhataRecord[]>([]);

  const [reminderDraft, setReminderDraft] = useState<string | null>(null);

  // Fetch real khata from API
  const loadKhata = () => {
    fetchFromApi<any[]>("/api/v1/finance/khata")
      .then((data) => {
        if (Array.isArray(data)) {
          const mapped = data.map((k: any) => ({
            id: k.id,
            name: k.contact_name,
            direction: k.direction,
            amount: Math.round(k.amount_minor / 100),
            notes: k.notes || "Khata record",
            settled: Math.round(k.settled_amount_minor / 100),
            dueDate: k.due_date
              ? new Date(k.due_date).toLocaleDateString([], {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "No due date",
          }));
          setRecords(mapped);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadKhata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useRealtime(() => loadKhata());

  const totalOwedToYou = records
    .filter((r) => r.direction === "LENT")
    .reduce((acc, cur) => acc + (cur.amount - cur.settled), 0);

  const totalYouOwe = records
    .filter((r) => r.direction === "BORROWED")
    .reduce((acc, cur) => acc + (cur.amount - cur.settled), 0);

  const handleSettle = async (id: string, fullAmount: number) => {
    setRecords(records.map((r) => (r.id === id ? { ...r, settled: fullAmount } : r)));
    try {
      await fetch(`${API_BASE}/api/v1/finance/khata/${id}/settle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount_minor: Math.round(fullAmount * 100) }),
      });
    } catch {}
  };

  const handleDraftReminder = (rec: KhataRecord) => {
    const text = `Hey ${rec.name}! Quick friendly reminder regarding the ₹${rec.amount} for "${rec.notes}". Let me know once you get a chance to settle via UPI. Thanks!`;
    setReminderDraft(text);
  };

  const filtered = records.filter((r) => {
    const matchFilter = filter === "ALL" || r.direction === filter;
    const matchSearch =
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.notes.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Peer Debt & Settlement Ledger
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            Khata Book
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Transparent peer lending, repayment schedules, and automated reminders.
          </p>
        </div>

        <Link
          href="/dashboard/finance"
          className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline"
        >
          ← Return to Finance Overview
        </Link>
      </div>

      {/* 2. Top Summary Hero Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#E8F8EE] dark:bg-emerald-950/20 border border-[#C4F0D3] dark:border-emerald-800/30 rounded-3xl p-6 text-emerald-950 dark:text-emerald-100">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            People Who Owe You (Lent)
          </div>
          <div className="text-3xl sm:text-4xl font-black mt-2">
            ₹{totalOwedToYou.toLocaleString()}
          </div>
          <p className="text-xs text-emerald-800/80 dark:text-emerald-300 mt-1">
            {records.filter((r) => r.direction === "LENT" && r.settled < r.amount).length} active receivables
          </p>
        </div>

        <div className="bg-[#FFF0EB] dark:bg-orange-950/20 border border-[#FDD9CE] dark:border-orange-900/30 rounded-3xl p-6 text-orange-950 dark:text-orange-100">
          <div className="text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300">
            Money You Owe (Borrowed)
          </div>
          <div className="text-3xl sm:text-4xl font-black mt-2">
            ₹{totalYouOwe.toLocaleString()}
          </div>
          <p className="text-xs text-orange-800/80 dark:text-orange-300 mt-1">
            {records.filter((r) => r.direction === "BORROWED" && r.settled < r.amount).length} pending payments
          </p>
        </div>

        <div className="bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Net Balance
            </div>
            <div className="text-3xl sm:text-4xl font-black text-[var(--text-primary)] mt-2">
              ₹{(totalOwedToYou - totalYouOwe).toLocaleString()}
            </div>
          </div>
          <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full self-start mt-2">
            Positive Cash Position
          </span>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by contact or notes..."
            className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200 dark:border-white/10 text-xs text-[var(--text-primary)]"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 shadow-sm text-xs font-semibold self-stretch sm:self-auto">
          {(["ALL", "LENT", "BORROWED"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-xl capitalize transition-colors ${
                filter === tab
                  ? "bg-charcoal-900 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-charcoal-900"
              }`}
            >
              {tab === "ALL" ? "All Entries" : tab === "LENT" ? "Money Lent" : "Money Borrowed"}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Ledger Table & Cards */}
      <div className="space-y-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className={`p-6 rounded-3xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              item.direction === "LENT"
                ? "bg-[#E8F8EE] dark:bg-emerald-950/20 border-[#C4F0D3] dark:border-emerald-800/30 text-emerald-950 dark:text-emerald-100"
                : "bg-[#FFF0EB] dark:bg-orange-950/20 border-[#FDD9CE] dark:border-orange-900/30 text-orange-950 dark:text-orange-100"
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/80 dark:bg-charcoal-800 flex items-center justify-center font-extrabold text-base shadow-xs shrink-0">
                {item.name[0]}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-base">{item.name}</h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/70 dark:bg-white/10">
                    {item.direction === "LENT" ? "They Owe You" : "You Owe Them"}
                  </span>
                </div>
                <p className="text-xs opacity-90 mt-1 max-w-xl">{item.notes}</p>
                <div className="flex items-center gap-3 mt-2 text-[11px] opacity-75 font-medium">
                  <span>Due Date: {item.dueDate}</span>
                  <span>•</span>
                  <span>
                    Status: {item.settled >= item.amount ? "Settled" : "Pending Settlement"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 self-end md:self-center">
              <div className="text-right">
                <div className="text-2xl font-black">₹{item.amount.toLocaleString()}</div>
                <div className="text-[10px] opacity-75">
                  {item.settled > 0 ? `Settled: ₹${item.settled}` : "Unsettled"}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {item.direction === "LENT" && item.settled < item.amount && (
                  <button
                    onClick={() => handleDraftReminder(item)}
                    className="px-3 py-2 rounded-xl bg-white/80 dark:bg-charcoal-800 hover:bg-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>
                )}

                {item.settled < item.amount ? (
                  <button
                    onClick={() => handleSettle(item.id, item.amount)}
                    className="px-4 py-2 rounded-xl bg-charcoal-900 text-white hover:bg-charcoal-800 text-xs font-bold shadow-xs transition-colors"
                  >
                    Mark Settled
                  </button>
                ) : (
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Settled
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* WhatsApp Draft Preview Modal */}
      {reminderDraft && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-charcoal-800 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-white/10 shadow-floating space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[var(--text-primary)]">
                Generated WhatsApp Reminder
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Ready to Send
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-[#E8F8EE] dark:bg-emerald-950/20 border border-[#C4F0D3] dark:border-emerald-800/30 text-xs font-medium text-emerald-950 dark:text-emerald-100">
              {reminderDraft}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setReminderDraft(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(reminderDraft);
                  alert("Copied to clipboard!");
                  setReminderDraft(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-charcoal-900 text-white hover:bg-charcoal-800"
              >
                Copy Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

