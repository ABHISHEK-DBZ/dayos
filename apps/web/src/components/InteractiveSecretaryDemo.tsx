"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Send,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Bot,
  Zap,
} from "lucide-react";

export default function InteractiveSecretaryDemo() {
  const [activePrompt, setActivePrompt] = useState<string>("Plan my day");
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [executed, setExecuted] = useState<boolean>(false);

  const scenarios: Record<string, { reply: string; actions: Array<{ title: string; type: string; badge: string; color: string; time?: string }> }> = {
    "Plan my day": {
      reply: "Good morning, Abhishek. I've reconciled your academic schedule, startup sprint commitments, and hackathon milestones. Here is your optimized agenda:",
      actions: [
        { title: "DBMS Lecture (College Room 204)", type: "SCHEDULE", badge: "Academic", color: "#42D9A0", time: "9:00 AM - 10:00 AM" },
        { title: "Lexacore Architecture Sync", type: "MEETING", badge: "Google Meet", color: "#51D8FF", time: "11:00 AM - 11:45 AM" },
        { title: "Flip the Switch Hackathon Review", type: "MILESTONE", badge: "Discord", color: "#FFC66D", time: "4:00 PM - 5:00 PM" },
        { title: "Deep Work: Final Demo Video Recording", type: "FOCUS_BLOCK", badge: "2 Hours", color: "#8957FF", time: "7:00 PM - 9:00 PM" },
      ],
    },
    "Summarize unread emails": {
      reply: "You have 12 unread emails across Gmail and Outlook. 1 requires your immediate attention before 6:00 PM:",
      actions: [
        { title: "Flip the Switch: Final Submission Portal Closing Soon", type: "EMAIL_TRIAGE", badge: "Urgent", color: "#FF806F" },
        { title: "Draft reply prepared with GitHub repository & Loom demo link", type: "DRAFT_READY", badge: "Needs Approval", color: "#8957FF" },
      ],
    },
    "Add ₹350 lunch expense": {
      reply: "Parsed expense intent: ₹350.00 (35,000 paise) categorized under Food from Primary Cash Wallet.",
      actions: [
        { title: "Logged ₹350 under Food • Current Month Spent: ₹18,420 / ₹25,000", type: "FINANCE_LEDGER", badge: "Minor Units", color: "#42D9A0" },
      ],
    },
  };

  const handleSelectScenario = (promptText: string) => {
    setActivePrompt(promptText);
    setIsTyping(true);
    setExecuted(false);
    setTimeout(() => {
      setIsTyping(false);
    }, 450);
  };

  const current = scenarios[activePrompt] || scenarios["Plan my day"];

  return (
    <div className="w-full max-w-4xl mx-auto rounded-3xl bg-dayos-card/90 border border-dayos-border p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
      {/* Top Ambient Glow */}
      <div className="absolute top-0 right-1/4 w-80 h-32 bg-dayos-violet/15 blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-white/10 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-dayos-violet/20 border border-dayos-violet/40 flex items-center justify-center text-dayos-lavender shadow-glowViolet">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              DAYOS AI Executive Core
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-dayos-emerald/15 text-dayos-emerald border border-dayos-emerald/30">
                Online
              </span>
            </h3>
            <p className="text-xs text-dayos-muted">Autonomous intent routing • 10 specialist agents active</p>
          </div>
        </div>

        {/* Prompt Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {Object.keys(scenarios).map((p) => (
            <button
              key={p}
              onClick={() => handleSelectScenario(p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activePrompt === p
                  ? "bg-dayos-violet text-white shadow-glowViolet"
                  : "bg-dayos-navy/80 text-dayos-muted hover:text-white border border-white/5"
              }`}
            >
              &ldquo;{p}&rdquo;
            </button>
          ))}
        </div>
      </div>

      {/* Main Conversation Stream */}
      <div className="py-6 space-y-5">
        {/* User Bubble */}
        <div className="flex justify-end">
          <div className="px-4 py-2.5 rounded-2xl bg-dayos-violet/20 border border-dayos-violet/40 text-white text-sm max-w-md font-medium shadow-sm">
            &ldquo;{activePrompt}&rdquo;
          </div>
        </div>

        {/* Assistant Response Bubble */}
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-dayos-midnight border border-dayos-violet/40 flex items-center justify-center text-dayos-lavender flex-shrink-0 mt-1">
            <Bot className="w-4 h-4" />
          </div>

          <div className="flex-1 space-y-4">
            <div className="p-4 rounded-2xl bg-dayos-surface/90 border border-white/10 text-sm text-slate-200 leading-relaxed">
              {isTyping ? (
                <div className="flex items-center gap-1.5 py-1">
                  <span className="w-2 h-2 rounded-full bg-dayos-violet animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-dayos-cyan animate-bounce" style={{ animationDelay: "0.15s" }} />
                  <span className="w-2 h-2 rounded-full bg-dayos-lavender animate-bounce" style={{ animationDelay: "0.3s" }} />
                </div>
              ) : (
                current.reply
              )}
            </div>

            {/* Generated Action Cards */}
            {!isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2.5"
              >
                {current.actions.map((act, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-dayos-midnight/60 border border-white/10 flex items-center justify-between hover:border-white/20 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: act.color }}
                      />
                      <div>
                        <div className="text-xs font-bold text-white tracking-tight">{act.title}</div>
                        {act.time && (
                          <div className="text-[11px] text-dayos-muted flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" /> {act.time}
                          </div>
                        )}
                      </div>
                    </div>

                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                      style={{
                        backgroundColor: `${act.color}15`,
                        color: act.color,
                        borderColor: `${act.color}35`,
                      }}
                    >
                      {act.badge}
                    </span>
                  </div>
                ))}

                {/* Human in the loop confirmation button */}
                <div className="pt-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-dayos-muted">
                    <ShieldCheck className="w-4 h-4 text-dayos-emerald" />
                    <span>Requires 1-click confirmation before mutating external calendar or sending email</span>
                  </div>

                  <button
                    onClick={() => setExecuted(true)}
                    disabled={executed}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      executed
                        ? "bg-dayos-emerald/20 text-dayos-emerald border border-dayos-emerald/40"
                        : "bg-dayos-violet hover:bg-dayos-violet/90 text-white shadow-glowViolet"
                    }`}
                  >
                    {executed ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Plan Synchronized
                      </>
                    ) : (
                      <>
                        <Zap className="w-3.5 h-3.5" /> Approve & Execute Actions
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

