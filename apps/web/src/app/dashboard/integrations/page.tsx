"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plug,
  Mail,
  Calendar,
  Video,
  MessageSquare,
  Github,
  RefreshCw,
  ShieldCheck,
  Zap,
  Server,
  Trash2,
  Play,
  ExternalLink,
  AlertTriangle,
  History,
} from "lucide-react";
import { API_BASE, fetchFromApi } from "@/lib/api";
import { SlideStepModal } from "@/components/SlideStepModal";

type IntegrationState =
  | "NOT_CONFIGURED"
  | "DISCONNECTED"
  | "AUTH_PENDING"
  | "CONNECTED"
  | "SYNCING"
  | "ERROR"
  | "TOKEN_EXPIRED"
  | "RECONNECT_REQUIRED";

interface IntegrationItem {
  id: string;
  name: string;
  category: string;
  status: IntegrationState;
  description: string;
  icon: string;
  auth_type: string;
  is_configured: boolean;
  oauth_supported: boolean;
  required_scopes: string[];
  granted_scopes: string[];
  connected_account?: string | null;
  last_synced_at: string;
  last_error?: string | null;
  health_status: string;
  token_expires_at?: string | null;
  endpoint_url?: string | null;
}

interface MCPServerItem {
  id: string;
  name: string;
  endpoint_url: string;
  transport: string;
  status: string;
  tools: Array<{ name: string; description?: string }>;
  allowed_tools: string[];
  last_error?: string | null;
  last_health_check_at?: string | null;
}

interface AuditLogItem {
  id: string;
  provider: string;
  action: string;
  status: string;
  detail?: string | null;
  created_at?: string | null;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  mail: Mail,
  calendar: Calendar,
  video: Video,
  "message-square": MessageSquare,
  github: Github,
  zap: Zap,
};

const stateBadgeClass = (status: IntegrationState) => {
  switch (status) {
    case "CONNECTED":
      return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
    case "SYNCING":
      return "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30";
    case "AUTH_PENDING":
      return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30";
    case "TOKEN_EXPIRED":
      return "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30";
    case "RECONNECT_REQUIRED":
    case "ERROR":
      return "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30";
    case "NOT_CONFIGURED":
      return "bg-zinc-500/10 text-zinc-500 border-zinc-500/20";
    default:
      return "bg-slate-500/10 text-slate-500 border-slate-500/20";
  }
};

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [mcpServers, setMcpServers] = useState<MCPServerItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [connectingItem, setConnectingItem] = useState<IntegrationItem | null>(null);
  const [showAddMcp, setShowAddMcp] = useState(false);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      fetchFromApi<IntegrationItem[]>("/api/v1/integrations").catch(() => []),
      fetchFromApi<MCPServerItem[]>("/api/v1/integrations/mcp/servers").catch(() => []),
      fetchFromApi<AuditLogItem[]>("/api/v1/integrations/audit-logs").catch(() => []),
    ])
      .then(([integData, mcpData, logData]) => {
        setIntegrations(Array.isArray(integData) ? integData : []);
        setMcpServers(Array.isArray(mcpData) ? mcpData : []);
        setAuditLogs(Array.isArray(logData) ? logData : []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const oauthProv = params.get("oauth");
      const oauthStatus = params.get("status");
      const oauthErr = params.get("error");
      if (oauthProv && oauthStatus) {
        setBanner({
          type: oauthStatus === "CONNECTED" ? "ok" : "err",
          text:
            oauthStatus === "CONNECTED"
              ? `${oauthProv.replace(/_/g, " ")} connected and verified via OAuth.`
              : `${oauthProv.replace(/_/g, " ")} OAuth: ${oauthErr || oauthStatus}`,
        });
      }
    }
    load();
  }, [load]);

  const startOAuth = async (item: IntegrationItem) => {
    setBusyId(item.id);
    setBanner(null);
    try {
      const res = await fetchFromApi<{ authorization_url: string }>(
        `/api/integrations/${item.id}/connect`
      );
      window.location.href = res.authorization_url;
    } catch (err: any) {
      setBanner({ type: "err", text: err?.message || `OAuth not configured for ${item.name}` });
    } finally {
      setBusyId(null);
    }
  };

  const runAction = async (id: string, path: string, successLabel: string) => {
    setBusyId(id);
    setBanner(null);
    try {
      const res = await fetchFromApi<any>(path, { method: "POST" });
      setBanner({
        type: res.status === "CONNECTED" || res.synced !== undefined ? "ok" : "err",
        text:
          res.last_error ||
          res.detail ||
          `${successLabel}: ${res.status || `Synced ${res.synced ?? 0} items`}`,
      });
      load();
    } catch (err: any) {
      setBanner({ type: "err", text: err?.message || "Operation failed." });
      load();
    } finally {
      setBusyId(null);
    }
  };

  const toggleMcpToolPermission = async (srv: MCPServerItem, toolName: string) => {
    const exists = srv.allowed_tools.includes(toolName);
    const next = exists
      ? srv.allowed_tools.filter((t) => t !== toolName)
      : [...srv.allowed_tools, toolName];
    await fetchFromApi(`/api/v1/integrations/mcp/servers/${srv.id}/permissions`, {
      method: "PATCH",
      body: JSON.stringify({ allowed_tools: next }),
    }).catch(() => {});
    load();
  };

  const connectedCount = integrations.filter((i) => i.status === "CONNECTED").length;

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      <SlideStepModal
        open={Boolean(connectingItem)}
        onClose={() => setConnectingItem(null)}
        title={`Connect ${connectingItem?.name || "Integration"}`}
        subtitle="Authenticated Verification"
        submitLabel="Verify & Connect"
        steps={[
          ...(connectingItem?.id === "whatsapp_business" || connectingItem?.id === "n8n"
            ? [
                {
                  key: "endpoint_url",
                  label:
                    connectingItem.id === "whatsapp_business"
                      ? "Reachable OpenWA Gateway URL (e.g. Docker/Tunnel HTTPS URL)"
                      : "n8n Base URL or Webhook URL",
                  placeholder:
                    connectingItem.id === "whatsapp_business"
                      ? "https://openwa.yourdomain.com (or http://openwa:2785 in Docker)"
                      : "https://n8n.yourdomain.com",
                  required: connectingItem.id === "n8n",
                },
              ]
            : []),
          {
            key: "access_token",
            label: `${connectingItem?.name || "Provider"} Access Token / API Key`,
            description:
              "Encrypted at rest with Fernet. Verified immediately against the provider's API before marking CONNECTED.",
            placeholder: "Paste a real provider token / PAT / API key",
            required: connectingItem?.id !== "whatsapp_business",
          },
        ]}
        onSubmit={async (v) => {
          if (!connectingItem) return;
          setBusyId(connectingItem.id);
          try {
            const res = await fetchFromApi<any>(`/api/v1/integrations/${connectingItem.id}/connect`, {
              method: "POST",
              body: JSON.stringify({
                access_token: v.access_token || "",
                endpoint_url: v.endpoint_url || "",
              }),
            });
            setBanner({
              type: "ok",
              text: `Verified ${connectingItem.name} (${res.connected_account || "CONNECTED"}).`,
            });
            load();
          } finally {
            setBusyId(null);
          }
        }}
      />

      <SlideStepModal
        open={showAddMcp}
        onClose={() => setShowAddMcp(false)}
        title="Register Streamable HTTP MCP Server"
        subtitle="MCP Bridge"
        submitLabel="Discover & Verify"
        steps={[
          { key: "name", label: "MCP Server Name", placeholder: "e.g. DAYOS Tools / GitHub MCP", required: true },
          { key: "endpoint_url", label: "Streamable HTTP Endpoint URL", type: "url", placeholder: "https://your-mcp-server.com/mcp", required: true },
          { key: "auth_header", label: "Authorization Header (optional)", placeholder: "Bearer ..." },
        ]}
        onSubmit={async (v) => {
          await fetchFromApi("/api/v1/integrations/mcp/servers", {
            method: "POST",
            body: JSON.stringify({
              name: v.name,
              endpoint_url: v.endpoint_url,
              auth_header: v.auth_header || undefined,
            }),
          });
          load();
        }}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Verified Connectors · {connectedCount} of {integrations.length} Operational
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            Integrations & MCP Bridge
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            OAuth 2.0 + PKCE, encrypted token storage, live health probes, and Streamable HTTP MCP tools.
          </p>
        </div>

        <button
          onClick={load}
          className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200 dark:border-white/10 text-xs font-bold shadow-sm transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh status</span>
        </button>
      </div>

      {banner && (
        <div
          className={`rounded-2xl px-4 py-3 text-xs font-semibold border flex items-center gap-2 ${
            banner.type === "ok"
              ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-300"
              : "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/40 text-rose-700 dark:text-rose-300"
          }`}
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{banner.text}</span>
        </div>
      )}

      {/* Provider Cards */}
      {loading ? (
        <div className="p-8 text-sm text-slate-400">Checking integration health...</div>
      ) : integrations.length === 0 ? (
        <div className="p-8 text-sm text-slate-400">Backend unreachable at {API_BASE}.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {integrations.map((item) => {
            const Icon = iconMap[item.icon] || Plug;
            const connected = item.status === "CONNECTED";
            const busy = busyId === item.id;
            return (
              <div
                key={item.id}
                className="p-6 rounded-3xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-white/10 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-[var(--text-primary)]" />
                      </div>
                      <div>
                        <h3 className="font-bold text-[var(--text-primary)] text-base">{item.name}</h3>
                        <span className="text-xs text-slate-500">{item.category}</span>
                      </div>
                    </div>
                    <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border ${stateBadgeClass(item.status)}`}>
                      {item.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{item.description}</p>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-white/[0.03] rounded-2xl p-3">
                    <div>
                      <span className="block text-[10px] uppercase font-bold opacity-70">Account</span>
                      <span className="font-semibold text-[var(--text-primary)] truncate block">
                        {item.connected_account || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold opacity-70">Last Sync / Health</span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {item.last_synced_at} · {item.health_status}
                      </span>
                    </div>
                    {item.granted_scopes.length > 0 && (
                      <div className="col-span-2">
                        <span className="block text-[10px] uppercase font-bold opacity-70">Scopes</span>
                        <span className="text-[11px] break-all">{item.granted_scopes.join(", ")}</span>
                      </div>
                    )}
                    {item.token_expires_at && (
                      <div className="col-span-2">
                        <span className="block text-[10px] uppercase font-bold opacity-70">Token Expires</span>
                        <span>{new Date(item.token_expires_at).toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  {item.last_error && (
                    <div className="text-[11px] text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-xl px-3 py-2">
                      {item.last_error}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.oauth_supported && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => startOAuth(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-charcoal-900 text-white hover:bg-charcoal-800 font-semibold disabled:opacity-50"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>OAuth Sign-In</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConnectingItem(item)}
                      className="px-3 py-1.5 rounded-full border border-slate-200 dark:border-white/10 font-semibold text-[var(--text-primary)] hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-50"
                    >
                      {connected ? "Update Token" : "Connect Token / URL"}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAction(item.id, `/api/v1/integrations/${item.id}/test`, `Test ${item.name}`)}
                      className="text-slate-600 dark:text-slate-300 hover:underline font-semibold"
                    >
                      Test
                    </button>
                    {connected && (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => runAction(item.id, `/api/v1/integrations/${item.id}/sync`, `Sync ${item.name}`)}
                          className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
                        >
                          Sync
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => runAction(item.id, `/api/v1/integrations/${item.id}/disconnect`, `Disconnect ${item.name}`)}
                          className="text-rose-500 hover:underline font-semibold"
                        >
                          Disconnect
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MCP Bridge Servers */}
      <div className="rounded-3xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Server className="w-5 h-5 text-emerald-500" />
            <div>
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">MCP Bridge Servers</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Streamable HTTP servers with live tool discovery, schema checks & per-workspace permissions.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAddMcp(true)}
            className="px-4 py-2 rounded-2xl bg-charcoal-900 text-white text-xs font-bold self-start sm:self-auto"
          >
            + Register MCP Server
          </button>
        </div>

        {mcpServers.length === 0 ? (
          <p className="text-xs text-slate-400">No external MCP servers registered yet.</p>
        ) : (
          <div className="space-y-3">
            {mcpServers.map((srv) => (
              <div key={srv.id} className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-[var(--text-primary)]">{srv.name}</div>
                    <div className="text-xs text-slate-400">{srv.endpoint_url}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase border ${stateBadgeClass(srv.status as IntegrationState)}`}>
                      {srv.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => runAction(srv.id, `/api/v1/integrations/mcp/servers/${srv.id}/health`, `MCP ${srv.name}`)}
                      className="text-xs font-semibold text-emerald-600 hover:underline"
                    >
                      Health Check
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetchFromApi(`/api/v1/integrations/mcp/servers/${srv.id}`, { method: "DELETE" });
                        load();
                      }}
                      aria-label="Delete MCP server"
                      className="p-1 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {srv.last_error && <p className="text-xs text-rose-500">{srv.last_error}</p>}
                {srv.tools.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {srv.tools.map((t) => {
                      const enabled = srv.allowed_tools.includes(t.name);
                      return (
                        <button
                          key={t.name}
                          type="button"
                          onClick={() => toggleMcpToolPermission(srv, t.name)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                            enabled
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                              : "bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400"
                          }`}
                        >
                          <Play className="w-2.5 h-2.5" />
                          <span>{t.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audit Logs */}
      <div className="rounded-3xl bg-white dark:bg-charcoal-800 border border-slate-200/80 dark:border-white/10 p-6 space-y-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-slate-400" />
          <h2 className="text-sm font-extrabold text-[var(--text-primary)]">Recent Integration Audit Trail</h2>
        </div>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-slate-400">No integration events recorded yet.</p>
        ) : (
          <div className="space-y-1.5 max-h-56 overflow-y-auto text-xs">
            {auditLogs.slice(0, 12).map((log) => (
              <div key={log.id} className="flex items-center justify-between gap-3 py-1.5 border-b border-slate-100 dark:border-white/5">
                <div className="truncate">
                  <span className="font-bold text-[var(--text-primary)]">{log.provider}</span>
                  <span className="mx-1.5 text-slate-400">·</span>
                  <span className="font-semibold">{log.action}</span>
                  {log.detail && <span className="ml-2 text-slate-400">{log.detail}</span>}
                </div>
                <span className="text-[10px] font-bold uppercase text-slate-500 shrink-0">{log.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-5 rounded-3xl bg-[#E8F8EE] dark:bg-emerald-950/20 border border-[#C4F0D3] dark:border-emerald-800/30 flex items-start gap-3 text-xs text-emerald-900 dark:text-emerald-100">
        <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
        <p>
          All credentials are encrypted at rest with Fernet, secrets are redacted from logs, and providers only display
          CONNECTED after a live authenticated API verification succeeds.
        </p>
      </div>
    </div>
  );
}
