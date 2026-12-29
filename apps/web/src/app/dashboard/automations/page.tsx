"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Zap, Plus, Play, RefreshCw, Trash2 } from "lucide-react";
import { fetchFromApi } from "@/lib/api";
import { SlideStepModal } from "@/components/SlideStepModal";

interface Automation {
  id: string;
  name: string;
  description?: string | null;
  trigger_type: string;
  trigger_config?: Record<string, unknown>;
  conditions?: Array<{ field: string; operator: string; value: unknown }>;
  action_type: string;
  action_config?: Record<string, unknown>;
  is_active: boolean;
  last_triggered_at?: string | null;
}

const themes = ["peach", "lavender", "mint"] as const;

function formatRule(value: unknown) {
  return typeof value === "string" ? value.replace(/_/g, " ") : JSON.stringify(value);
}

export default function AutomationsPage() {
  const [workflows, setWorkflows] = useState<Automation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    fetchFromApi<Automation[]>("/api/v1/automations")
      .then((data) => setWorkflows(Array.isArray(data) ? data : []))
      .catch(() => setWorkflows([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (id: string) => {
    const data = await fetchFromApi<any>(`/api/v1/automations/${id}/toggle`, { method: "PATCH" }).catch(() => null);
    if (data) {
      setWorkflows((prev) =>
        prev.map((w) => (w.id === id ? { ...w, is_active: data.is_active } : w))
      );
    }
  };

  const trigger = async (id: string) => {
    await fetchFromApi(`/api/v1/automations/${id}/trigger`, { method: "POST" }).catch(() => {});
    load();
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      <SlideStepModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="New Automation Recipe"
        subtitle="n8n MCP & Triggers"
        submitLabel="Create Recipe"
        steps={[
          { key: "name", label: "Recipe Name", placeholder: "e.g. Sync WhatsApp Leads to n8n", required: true },
          {
            key: "trigger_type",
            label: "Trigger Event",
            type: "select",
            defaultValue: "SCHEDULED",
            options: [
              { label: "Scheduled / Cron", value: "SCHEDULED" },
              { label: "New Inbox Message", value: "INBOX_RECEIVED" },
              { label: "Expense Logged", value: "EXPENSE_LOGGED" },
              { label: "n8n MCP Webhook", value: "N8N_MCP_EVENT" },
            ],
          },
          {
            key: "action_type",
            label: "Action Type",
            type: "select",
            defaultValue: "N8N_WEBHOOK",
            options: [
              { label: "Trigger n8n MCP / Webhook", value: "N8N_WEBHOOK" },
              { label: "Create Workspace Task", value: "CREATE_TASK" },
              { label: "Send Notification", value: "NOTIFY" },
            ],
          },
          { key: "webhook_url", label: "n8n Webhook / MCP URL (optional if connected in Integrations)", type: "url", placeholder: "https://your-n8n.app/webhook/..." },
          { key: "description", label: "Description (optional)", placeholder: "What does this recipe automate?" },
        ]}
        onSubmit={async (v) => {
          await fetchFromApi("/api/v1/automations", {
            method: "POST",
            body: JSON.stringify({
              name: v.name,
              description: v.description || undefined,
              trigger_type: v.trigger_type || "SCHEDULED",
              action_type: v.action_type || "N8N_WEBHOOK",
              action_config: v.webhook_url ? { webhook_url: v.webhook_url } : {},
            }),
          });
          load();
        }}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Autonomous Workflows
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            Automation Studio
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Trigger-Condition-Action recipes connected with n8n MCP & webhooks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Link
            href="/dashboard/integrations"
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200 dark:border-white/10 text-xs font-bold transition-colors"
          >
            <Zap className="w-3.5 h-3.5 text-rose-500" />
            <span>Connect n8n MCP</span>
          </Link>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-charcoal-900 text-white hover:bg-charcoal-800 text-xs font-bold shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Recipe</span>
          </button>
          <button
            onClick={load}
            className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200 dark:border-white/10 text-xs font-bold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-sm text-slate-400">Loading workflows...</div>
      ) : workflows.length === 0 ? (
        <div className="p-8 text-sm text-slate-400">No automation rules yet.</div>
      ) : (
        <div className="space-y-4">
          {workflows.map((w, idx) => {
            const theme = themes[idx % themes.length];
            return (
              <div
                key={w.id}
                className={`p-6 rounded-3xl border transition-all ${
                  theme === "peach"
                    ? "bg-[#FFF0EB] border-[#FDD9CE] dark:bg-orange-950/20 dark:border-orange-900/30 text-orange-950 dark:text-orange-100"
                    : theme === "lavender"
                    ? "bg-[#F4ECFB] border-[#E7D6F8] dark:bg-purple-950/20 dark:border-purple-800/30 text-purple-950 dark:text-purple-100"
                    : "bg-[#E8F8EE] border-[#C4F0D3] dark:bg-emerald-950/20 dark:border-emerald-800/30 text-emerald-950 dark:text-emerald-100"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-white/80 dark:bg-charcoal-800 shadow-xs flex items-center justify-center font-bold text-xs">
                      <Zap className="w-5 h-5 text-current" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base">{w.name}</h3>
                      <div className="text-[11px] opacity-75 mt-0.5">
                        {w.last_triggered_at
                          ? `Last run: ${new Date(w.last_triggered_at).toLocaleString()}`
                          : "Never run"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => trigger(w.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 dark:bg-charcoal-800 text-xs font-bold hover:bg-white transition-colors"
                    >
                      <Play className="w-3 h-3" />
                      Run
                    </button>
                    <button
                      onClick={() => toggle(w.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                        w.is_active ? "bg-charcoal-900 text-white" : "bg-white/80 text-slate-500"
                      }`}
                    >
                      {w.is_active ? "Active Rule" : "Paused"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setWorkflows((prev) => prev.filter((item) => item.id !== w.id));
                        await fetchFromApi(`/api/v1/automations/${w.id}`, { method: "DELETE" }).catch(() => {});
                        load();
                      }}
                      aria-label="Delete rule"
                      className="p-1.5 rounded-full bg-white/70 dark:bg-charcoal-800 text-slate-400 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 pt-4 border-t border-black/5 dark:border-white/5 text-xs font-semibold">
                  <div className="p-3 rounded-2xl bg-white/70 dark:bg-charcoal-800">
                    <span className="text-[10px] font-bold uppercase opacity-60 block">Trigger</span>
                    <span className="mt-1 block">{formatRule(w.trigger_type)}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/70 dark:bg-charcoal-800">
                    <span className="text-[10px] font-bold uppercase opacity-60 block">Condition</span>
                    <span className="mt-1 block">
                      {w.conditions && w.conditions.length > 0
                        ? w.conditions
                            .map((c) => `${c.field} ${c.operator} ${c.value}`)
                            .join(", ")
                        : "Always"}
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/70 dark:bg-charcoal-800">
                    <span className="text-[10px] font-bold uppercase opacity-60 block">Action</span>
                    <span className="mt-1 block">{formatRule(w.action_type)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
