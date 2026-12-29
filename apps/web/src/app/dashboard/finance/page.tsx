"use client";

import { API_BASE } from "@/lib/api";
import { useRealtime } from "@/lib/realtime";
import { useAuth } from "@/components/AuthProvider";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  Users,
  CheckCircle2,
  Receipt,
  Sparkles,
  CreditCard,
  TrendingUp,
  Calendar,
  Share2,
  DollarSign,
  ChevronRight,
  MoreVertical,
  Check,
  Send,
  Building,
  Coins,
} from "lucide-react";

interface KhataItem {
  id: string;
  name: string;
  direction: "LENT" | "BORROWED";
  amount: number;
  notes: string;
  settled: number;
  dueDate?: string;
}

interface TransactionItem {
  id: string;
  desc: string;
  cat: string;
  amount: number;
  type: "INCOME" | "EXPENSE";
  time: string;
  ts?: number;
  merchantIcon?: string;
}

export default function FinanceDashboard() {
  const { user } = useAuth();
  const firstName = user?.full_name?.trim().split(/\s+/)[0] || "there";
  const [activeTab, setActiveTab] = useState<"overview" | "khata" | "transactions">("overview");

  // Real Database state (no hardcoded mock data)
  const [accounts, setAccounts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [khataList, setKhataList] = useState<KhataItem[]>([]);

  // Modal State for adding transaction
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDesc, setNewDesc] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newType, setNewType] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [newCat, setNewCat] = useState("Food");

  // Fetch live finance accounts, transactions, and khata in parallel
  const loadFinance = async () => {
    try {
      const [accRes, txRes, khataRes] = await Promise.all([
        fetch(API_BASE + "/api/v1/finance/accounts").then((r) => (r.ok ? r.json() : [])).catch(() => []),
        fetch(API_BASE + "/api/v1/finance/transactions").then((r) => (r.ok ? r.json() : [])).catch(() => []),
        fetch(API_BASE + "/api/v1/finance/khata").then((r) => (r.ok ? r.json() : [])).catch(() => []),
      ]);

      if (Array.isArray(accRes)) {
        setAccounts(accRes);
      }

      if (Array.isArray(txRes)) {
        setTransactions(
          txRes.map((t: any) => ({
            id: t.id,
            desc: t.description,
            cat: t.category,
            amount: Math.round(t.amount_minor / 100),
            type: t.transaction_type,
            time: new Date(t.transaction_date).toLocaleDateString([], {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            ts: new Date(t.transaction_date).getTime(),
            merchantIcon: t.category === "Food" ? "🍽" : t.category === "Travel" ? "🚗" : "💳",
          }))
        );
      }

      if (Array.isArray(khataRes)) {
        setKhataList(
          khataRes.map((k: any) => ({
            id: k.id,
            name: k.contact_name,
            direction: k.direction,
            amount: Math.round(k.amount_minor / 100),
            notes: k.notes || "Khata ledger entry",
            settled: Math.round(k.settled_amount_minor / 100),
            dueDate: k.due_date
              ? new Date(k.due_date).toLocaleDateString([], { month: "short", day: "numeric" })
              : undefined,
          }))
        );
      }
    } catch {}
  };

  useEffect(() => {
    loadFinance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useRealtime(() => loadFinance());

  const totalBalance = accounts.reduce(
    (acc, cur) => acc + Math.round((cur.balance_minor || 0) / 100),
    0
  );

  const lentTotal = khataList
    .filter((k) => k.direction === "LENT")
    .reduce((acc, cur) => acc + (cur.amount - cur.settled), 0);

  const borrowedTotal = khataList
    .filter((k) => k.direction === "BORROWED")
    .reduce((acc, cur) => acc + (cur.amount - cur.settled), 0);

  const expenseTotal = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((acc, cur) => acc + cur.amount, 0);
  const incomeTotal = transactions
    .filter((t) => t.type === "INCOME")
    .reduce((acc, cur) => acc + cur.amount, 0);
  const flowTotal = expenseTotal + incomeTotal;
  const expensePercent = flowTotal ? Math.round((expenseTotal / flowTotal) * 100) : 0;
  const incomePercent = flowTotal ? 100 - expensePercent : 0;
  const BUDGET = 25000;
  const budgetUsedPercent = Math.min(100, Math.round((expenseTotal / BUDGET) * 100));

  const now = new Date();
  const monthlyBars = Array.from({ length: 5 }, (_, i) => {
    const month = new Date(now.getFullYear(), now.getMonth() - 4 + i, 1);
    const total = transactions
      .filter((t) => {
        if (!t.ts) return false;
        const d = new Date(t.ts);
        return d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth();
      })
      .reduce((sum, t) => sum + t.amount, 0);
    return { month: month.toLocaleDateString([], { month: "short" }), total };
  });
  const maxMonthTotal = Math.max(...monthlyBars.map((b) => b.total), 1);

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc || !newAmount) return;

    const parsed = parseFloat(newAmount);
    const newTx: TransactionItem = {
      id: "tx-" + Date.now(),
      desc: newDesc,
      cat: newCat,
      amount: parsed,
      type: newType,
      time: "Today",
      ts: Date.now(),
      merchantIcon: newType === "INCOME" ? "💰" : "💳",
    };

    setTransactions([newTx, ...transactions]);
    setShowAddModal(false);
    setNewDesc("");
    setNewAmount("");

    try {
      const res = await fetch(API_BASE + "/api/v1/finance/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          account_id: accounts[0]?.id || "default",
          amount_minor: Math.round(parsed * 100),
          category: newCat,
          description: newDesc,
          transaction_type: newType,
        }),
      });
      if (res.ok) {
        loadFinance();
      }
    } catch {}
  };

  const handleSettleKhata = async (id: string, amount: number) => {
    setKhataList(
      khataList.map((k) => (k.id === id ? { ...k, settled: amount } : k))
    );
    try {
      await fetch(`${API_BASE}/api/v1/finance/khata/${id}/settle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount_minor: Math.round(amount * 100) }),
      });
    } catch {}
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* 1. Header with greeting and contact avatars capsule (Inspired by Reference 2 Fenco header) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Finance & Khata Book
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            Hello, {firstName}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            View and control your finances, accounts & peer settlements here.
          </p>
        </div>

        {/* Contact avatars row in a capsule */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 shadow-sm">
            <span className="text-[11px] font-bold text-slate-400 pl-1">Network</span>
            <div className="flex -space-x-2">
              {khataList.length > 0 ? (
                Array.from(new Set(khataList.map((k) => k.name)))
                  .slice(0, 4)
                  .map((personName, idx) => {
                    const colors = ["bg-slate-800", "bg-blue-600", "bg-purple-600", "bg-emerald-600"];
                    return (
                      <div
                        key={personName}
                        className={`w-8 h-8 rounded-full ${colors[idx % colors.length]} text-white flex items-center justify-center text-xs font-bold ring-2 ring-white dark:ring-charcoal-800`}
                        title={personName}
                      >
                        {personName.charAt(0).toUpperCase()}
                      </div>
                    );
                  })
              ) : (
                <span className="text-[11px] text-slate-400 px-1">Contacts</span>
              )}
            </div>
            <Link
              href="/dashboard/contacts"
              className="w-7 h-7 rounded-full bg-slate-100 dark:bg-charcoal-700 hover:bg-slate-200 text-slate-600 dark:text-slate-200 flex items-center justify-center text-xs transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-charcoal-900 text-white hover:bg-charcoal-800 text-xs font-bold shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* 2. Top Three Hero Cards (Inspired by Reference 2 Fenco middle cards) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Card 1: Balance Statistics (4 cols) */}
        <div className="md:col-span-5 liquid-card bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Balance Statistics</span>
              <span className="text-[11px] text-slate-400">Total amount</span>
            </div>

            <div className="text-3xl sm:text-4xl font-black text-[var(--text-primary)] mt-3 tracking-tight">
              ₹{totalBalance.toLocaleString()}
            </div>

            <div className="flex items-center gap-2 mt-2">
              {(() => {
                const netFlow = incomeTotal - expenseTotal;
                const positive = netFlow >= 0;
                return (
                  <span
                    className={`inline-flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full border ${
                      positive
                        ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/60"
                        : "text-rose-600 bg-rose-50 dark:bg-rose-950/40 border-rose-200/60"
                    }`}
                  >
                    <ArrowUpRight className={`w-3 h-3 ${positive ? "" : "rotate-90"}`} />
                    {positive ? "+" : "-"}₹{Math.abs(netFlow).toLocaleString()}
                  </span>
                );
              })()}
              <span className="text-[11px] text-slate-400">
                {transactions.length} recorded {transactions.length === 1 ? "transaction" : "transactions"}
              </span>
            </div>
          </div>
          {/* Mini bar chart: last 5 months of transaction activity */}
          <div className="pt-6">
            <div className="flex items-end justify-between gap-3 h-20 px-2">
              {monthlyBars.map((bar) => (
                <div key={bar.month} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full bg-slate-100 dark:bg-charcoal-700 rounded-full h-16 flex items-end overflow-hidden p-0.5"
                    title={`${bar.month}: ₹${bar.total.toLocaleString()}`}
                  >
                    <div
                      className="w-full bg-[#7C88AD] dark:bg-sky-400/80 rounded-full transition-all duration-500"
                      style={{ height: `${Math.max(8, Math.round((bar.total / maxMonthTotal) * 100))}%` }}
                    />
                  </div>
                  <span
                    className="text-[10px] font-semibold text-slate-400"
                    suppressHydrationWarning
                  >
                    {bar.month}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Digital Debit Card ("THE BANK OF ANYTHING", Reference 2 exact style) (4 cols) */}
        <div className="md:col-span-4 liquid-card rounded-3xl p-6 bg-gradient-to-tr from-[#6576A4] to-[#8FA2D4] text-white shadow-elevated flex flex-col justify-between relative overflow-hidden min-h-[220px]">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-44 h-44 bg-white/10 rounded-full blur-2xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-widest uppercase text-white/90">
                THE BANK OF ANYTHING
              </span>
              <span className="text-xs font-semibold text-white/80">DAYOS Pay</span>
            </div>

            {/* Gold EMV Smart Chip */}
            <div className="w-9 h-7 rounded-md bg-gradient-to-br from-amber-200 via-amber-300 to-amber-500 mt-4 shadow-xs border border-amber-400/50" />
          </div>

          <div>
            {/* Embossed Card Numbers */}
            <div className="flex items-center gap-3 text-lg font-mono tracking-widest text-white font-bold">
              <span>••••</span>
              <span>••••</span>
              <span>••••</span>
              <span>2734</span>
            </div>

            <div className="flex items-end justify-between mt-4">
              <div>
                <div className="text-[9px] uppercase tracking-wider text-white/70">
                  Valid 03/24 - 03/28
                </div>
                <div className="text-sm font-bold tracking-wide mt-0.5">
                  {user?.full_name || "DAYOS Member"}
                </div>
              </div>

              {/* Overlapping Pastel Mastercard / Visa Circles */}
              <div className="flex -space-x-2">
                <div className="w-6 h-6 rounded-full bg-rose-400/90" />
                <div className="w-6 h-6 rounded-full bg-amber-300/90" />
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Analytics Semi-Circular Donut Gauge (3 cols) */}
        <div className="md:col-span-3 liquid-card bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-[var(--text-primary)]">Analytics</h3>
            <span className="text-[10px] text-slate-400 font-medium">Monthly</span>
          </div>

          {/* Half Ring / Arc Progress Indicator */}
          <div className="relative flex flex-col items-center justify-center my-auto py-2">
            <svg className="w-36 h-20 overflow-visible" viewBox="0 0 100 50">
              {/* Background Arc */}
              <path
                d="M 10 50 A 40 40 0 0 1 90 50"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="10"
                strokeLinecap="round"
              />
              {/* Colored Segments */}
              <path
                d="M 10 50 A 40 40 0 0 1 76 20"
                fill="none"
                stroke="#687AA8"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <path
                d="M 77 21 A 40 40 0 0 1 88 44"
                fill="none"
                stroke="#E4C868"
                strokeWidth="10"
                strokeLinecap="round"
              />
            </svg>

            <div className="text-center mt-[-10px]">
              <div className="text-2xl font-black text-[var(--text-primary)]">{budgetUsedPercent}%</div>
              <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Budget Used
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                ₹{expenseTotal.toLocaleString()} of ₹{BUDGET.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-3 text-[11px] font-medium text-slate-500 pt-2 border-t border-slate-100 dark:border-white/5">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#687AA8]" /> Done
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#E4C868]" /> In progress
            </span>
          </div>
        </div>
      </div>

      {/* 3. Middle Row: Last Transactions & Expenses/Income Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left: Last Transactions Card (7 cols) */}
        <div className="md:col-span-7 bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-[var(--text-primary)]">
                Last Transactions
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Real-time activity across linked accounts
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline"
            >
              + Record
            </button>
          </div>

          <div className="space-y-3">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-charcoal-700/50 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-white/5"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-charcoal-700 flex items-center justify-center text-base">
                    {tx.merchantIcon || (tx.type === "INCOME" ? "💰" : "💳")}
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs sm:text-sm text-[var(--text-primary)]">
                      {tx.desc}
                    </h4>
                    <span className="text-[11px] text-slate-400">{tx.time}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`font-bold text-xs sm:text-sm ${
                      tx.type === "INCOME"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-[var(--text-primary)]"
                    }`}
                  >
                    {tx.type === "INCOME" ? "+" : "-"}₹{tx.amount.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">{tx.cat}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Expenses & Income Comparison + Promo Card (5 cols) */}
        <div className="md:col-span-5 space-y-6">
          {/* Expenses & Income Card */}
          <div className="bg-white dark:bg-charcoal-800 rounded-3xl p-6 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-[var(--text-primary)]">
              Expenses & Income
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-2xl font-black text-slate-700 dark:text-slate-200">
                  {expensePercent}%
                </div>
                <div className="text-xs font-semibold text-slate-400">Expenses</div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-charcoal-700 mt-2 overflow-hidden">
                  <div className="h-full bg-[#7C88AD] rounded-full" style={{ width: `${expensePercent}%` }} />
                </div>
              </div>

              <div>
                <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
                  {incomePercent}%
                </div>
                <div className="text-xs font-semibold text-slate-400">Income</div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-charcoal-700 mt-2 overflow-hidden">
                  <div className="h-full bg-[#E5CA72] rounded-full" style={{ width: `${incomePercent}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Dark Charcoal Action Banner (Reference 2 exact layout) */}
          <div className="bg-charcoal-900 text-white rounded-3xl p-5 border border-charcoal-800 shadow-elevated flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Executive Khata Ledger</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Track peer lending, loan recovery and automatic WhatsApp reminder drafts.
              </p>
            </div>

            <Link
              href="/dashboard/khata"
              className="px-3.5 py-2 rounded-full bg-white text-charcoal-900 text-xs font-bold hover:bg-slate-100 transition-colors shrink-0"
            >
              Open Khata
            </Link>
          </div>
        </div>
      </div>

      {/* 4. Khata Book Peer-Settlement Section (Fulfilling Requirement 4) */}
      <div className="bg-white dark:bg-charcoal-800 rounded-3xl p-6 sm:p-8 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <Receipt className="w-5 h-5 text-emerald-600" />
              <span>Khata Book • Peer Lending & Settlements</span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Clear record of money you lent, money you borrowed, and pending dues.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-2xl bg-[#E8F8EE] dark:bg-emerald-950/30 border border-[#C4F0D3] dark:border-emerald-800/40 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              You are owed: ₹{lentTotal.toLocaleString()}
            </div>
            <div className="px-3.5 py-1.5 rounded-2xl bg-[#FFF0EB] dark:bg-orange-950/30 border border-[#FDD9CE] dark:border-orange-900/40 text-xs font-bold text-orange-800 dark:text-orange-300">
              You owe: ₹{borrowedTotal.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Khata Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {khataList.map((item) => (
            <div
              key={item.id}
              className={`p-5 rounded-2xl border transition-all ${
                item.direction === "LENT"
                  ? "bg-[#E8F8EE] dark:bg-emerald-950/20 border-[#C4F0D3] dark:border-emerald-800/40"
                  : "bg-[#FFF0EB] dark:bg-orange-950/20 border-[#FDD9CE] dark:border-orange-900/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-[var(--text-primary)]">
                  {item.name}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    item.direction === "LENT"
                      ? "bg-emerald-200/80 text-emerald-900"
                      : "bg-orange-200/80 text-orange-900"
                  }`}
                >
                  {item.direction === "LENT" ? "They Owe You" : "You Owe Them"}
                </span>
              </div>

              <div className="text-2xl font-black text-[var(--text-primary)] mt-3">
                ₹{item.amount.toLocaleString()}
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                {item.notes}
              </p>

              <div className="flex items-center justify-between text-[11px] text-slate-500 mt-4 pt-3 border-t border-black/5 dark:border-white/5">
                <span>Due: {item.dueDate || "Nov 16"}</span>
                {item.settled >= item.amount ? (
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Settled
                  </span>
                ) : (
                  <button
                    onClick={() => handleSettleKhata(item.id, item.amount)}
                    className="font-bold text-purple-700 hover:underline"
                  >
                    Mark Settled
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-charcoal-800 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-white/10 shadow-floating space-y-4 animate-fade-in">
            <h3 className="font-bold text-lg text-[var(--text-primary)]">Record Transaction</h3>

            <form onSubmit={handleCreateTransaction} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500">Description</label>
                <input
                  type="text"
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="e.g. Swiggy food delivery, Cloud server..."
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-charcoal-700 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    placeholder="500"
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-charcoal-700 text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500">Type</label>
                  <select
                    value={newType}
                    onChange={(e: any) => setNewType(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-charcoal-700 text-xs"
                  >
                    <option value="EXPENSE">Expense</option>
                    <option value="INCOME">Income</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Category</label>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-charcoal-700 text-xs"
                >
                  <option value="Food">Food & Dining</option>
                  <option value="Travel">Travel & Commute</option>
                  <option value="Project">Project & Hosting</option>
                  <option value="College">College & Books</option>
                  <option value="Freelance">Freelance & Retainer</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-charcoal-900 text-white hover:bg-charcoal-800"
                >
                  Save Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
