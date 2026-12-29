"use client";

import { fetchFromApi } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

import { useState } from "react";
import {
  Sparkles,
  Mic,
  Send,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowRight,
  Zap,
  Check,
  RotateCcw,
  Volume2,
  Layers,
  ChevronRight,
  ShieldCheck,
  Flame,
} from "lucide-react";

export default function AiExecutivePage() {
  const { user } = useAuth();
  const firstName = user?.full_name?.trim().split(/\s+/)[0] || "there";
  const [prompt, setPrompt] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isThinking, setIsThinking] = useState(false);

  const [conversation, setConversation] = useState<Array<{
    role: "user" | "assistant";
    text: string;
    actions?: Array<{ id: string; title: string; detail: string; kind: string }>;
    approved?: boolean;
  }>>([
    {
      role: "assistant",
      text: "I am your DAYOS AI Executive. Tell me in plain English to schedule meetings, log expenses or income, record Khata, add tasks, courses, or hackathons.",
    },
  ]);

  const handleAsk = async (queryText?: string) => {
    const q = queryText || prompt;
    if (!q.trim()) return;

    setConversation((prev) => [...prev, { role: "user", text: q }]);
    setPrompt("");
    setIsThinking(true);

    try {
      const data = await fetchFromApi<any>("/api/v1/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: q }),
      });

      const actions = (data.proposed_actions || []).map((a: any) => ({
        id: a.id,
        title: a.title,
        kind: a.action_type.replace(/_/g, " "),
        detail:
          Object.entries(a.parameters || {})
            .map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`)
            .join(" • ") || "No parameters",
      }));
      setConversation((prev) => [
        ...prev,
        { role: "assistant", text: data.reply || "I have analyzed your request.", actions },
      ]);
    } catch {
      setConversation((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Hi ${firstName}, please make sure you are signed in and the backend is reachable, then try again.`,
          actions: [],
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const approveAction = async (idx: number) => {
    const actions = conversation[idx]?.actions || [];
    await Promise.all(
      actions.map((a) =>
        fetchFromApi(`/api/v1/ai/actions/${a.id}/approve`, { method: "POST" })
      )
    );
    setConversation((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, approved: true } : item))
    );
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* 1. Header */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Autonomous Command Center
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
          AI Executive Director
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">
          Proactive scheduling, multi-agent orchestration, and operational execution.
        </p>
      </div>

      {/* 2. Conversation & Action Proposal Canvas */}
      <div className="bg-white dark:bg-charcoal-800 rounded-3xl p-6 sm:p-8 border border-slate-200/70 dark:border-white/10 shadow-sm space-y-6 min-h-[460px] flex flex-col justify-between">
        {/* Messages */}
        <div className="space-y-6">
          {conversation.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3.5 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="w-9 h-9 rounded-2xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-xl space-y-3 ${
                  msg.role === "user"
                    ? "bg-charcoal-900 text-white rounded-3xl rounded-tr-sm px-5 py-3 text-xs sm:text-sm font-medium"
                    : "bg-slate-50 dark:bg-charcoal-700/60 rounded-3xl rounded-tl-sm p-5 border border-slate-200/70 dark:border-white/10 text-xs sm:text-sm text-[var(--text-primary)]"
                }`}
              >
                <p className="leading-relaxed">{msg.text}</p>

                {/* Proposed actions from the orchestrator */}
                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                      <span>Proposed Actions</span>
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                        {msg.actions.length} pending
                      </span>
                    </div>

                    <div className="space-y-2">
                      {msg.actions.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-2xl border bg-[#F4ECFB] border-[#E7D6F8] text-purple-950 dark:bg-purple-950/20 dark:border-purple-800/30 dark:text-purple-100 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-bold">{item.title}</span>
                            <div className="text-[10px] opacity-75 font-medium">{item.detail}</div>
                          </div>
                          <span className="font-bold text-[10px] uppercase px-2 py-0.5 rounded-full bg-white/70 dark:bg-white/10">
                            {item.kind}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        onClick={() => approveAction(idx)}
                        disabled={msg.approved}
                        className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                          msg.approved
                            ? "bg-emerald-600 text-white"
                            : "bg-charcoal-900 text-white hover:bg-charcoal-800"
                        }`}
                      >
                        {msg.approved ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Approved & Applied</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve Actions</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="flex items-center gap-3 text-xs text-slate-400 animate-pulse pl-12">
              <Sparkles className="w-4 h-4 text-purple-500 animate-spin" />
              <span>Analyzing constraints, timetable and optimal deep work blocks...</span>
            </div>
          )}
        </div>

        {/* 3. Input Controls Bar & Animated Voice Waveform */}
        <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-white/5">
          {/* Animated Voice Waveform when recording */}
          {isRecording && (
            <div className="flex items-center justify-center gap-1.5 py-3 bg-[#F4ECFB] dark:bg-purple-950/30 rounded-2xl border border-[#E7D6F8] dark:border-purple-800/40">
              <span className="text-xs font-bold text-purple-700 dark:text-purple-300 mr-2">
                Listening to your prompt...
              </span>
              {[20, 36, 16, 44, 28, 52, 20, 38, 16].map((h, i) => (
                <div
                  key={i}
                  className="w-1 bg-purple-600 dark:bg-purple-400 rounded-full animate-pulse"
                  style={{ height: `${h}px`, animationDelay: `${i * 100}ms` }}
                />
              ))}
            </div>
          )}

          {/* Prompt Input Form */}
          <div className="relative">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAsk()}
              placeholder="e.g. 'Plan my day around my college schedule' or 'Settle loan with Rohan'..."
              className="w-full pl-5 pr-28 py-3.5 rounded-2xl bg-slate-50 dark:bg-charcoal-700/60 border border-slate-200/80 dark:border-white/10 text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-purple-400"
            />

            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsRecording(!isRecording)}
                className={`p-2 rounded-xl transition-colors ${
                  isRecording
                    ? "bg-rose-500 text-white"
                    : "text-slate-400 hover:text-purple-600 hover:bg-slate-100 dark:hover:bg-charcoal-600"
                }`}
                title="Voice Input"
              >
                <Mic className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleAsk()}
                disabled={isThinking || !prompt.trim()}
                className="p-2.5 rounded-xl bg-charcoal-900 text-white hover:bg-charcoal-800 disabled:opacity-40 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick suggestions */}
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              "Plan my day around my college schedule",
              "Draft WhatsApp payment reminder for Rohan",
              "Review high priority tasks before 6 PM",
              "Prepare Flip the Switch submission package",
            ].map((suggest) => (
              <button
                key={suggest}
                onClick={() => {
                  setPrompt(suggest);
                  handleAsk(suggest);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-charcoal-700 text-slate-600 dark:text-slate-300 hover:bg-purple-50 hover:text-purple-700 dark:hover:bg-purple-950/40 text-[11px] font-medium transition-colors"
              >
                {suggest}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
