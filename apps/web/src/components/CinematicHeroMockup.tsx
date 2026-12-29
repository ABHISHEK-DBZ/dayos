"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Calendar,
  Mail,
  Video,
  MessageSquare,
  Sparkles,
  Wallet,
  CheckCircle2,
  TrendingUp,
  Clock,
  Mic,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export function CinematicHeroMockup() {
  const containerRef = useRef<HTMLDivElement>(null);

  // Mouse tilt physics for 3D stage
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 180 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const phoneTranslateZ = useTransform(smoothX, [-0.5, 0.5], [40, 80]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(xPct);
    mouseY.set(yPct);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-6xl mx-auto py-10 px-4 perspective-1000 flex items-center justify-center select-none"
    >
      {/* Dynamic atmospheric back-glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[450px] bg-gradient-to-tr from-brand-primary/30 via-brand-lavender/20 to-brand-cyan/20 blur-[120px] rounded-full pointer-events-none -z-10" />

      {/* Orbiting Service Badges with gentle floating physics */}
      <motion.div
        animate={{ y: [-6, 6, -6], rotate: [0, 2, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-4 left-8 sm:left-16 z-30 hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-dayos-card/90 border border-brand-primary/40 backdrop-blur-xl shadow-[0_10px_25px_rgba(137,87,255,0.3)] text-xs text-white"
      >
        <span className="w-5 h-5 rounded-md bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white">
          <Calendar className="w-3 h-3" />
        </span>
        <span className="font-heading font-medium">Google Calendar</span>
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
      </motion.div>

      <motion.div
        animate={{ y: [6, -6, 6], rotate: [0, -2, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        className="absolute top-24 right-4 sm:right-12 z-30 hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-dayos-card/90 border border-brand-cyan/40 backdrop-blur-xl shadow-[0_10px_25px_rgba(81,216,255,0.25)] text-xs text-white"
      >
        <span className="w-5 h-5 rounded-md bg-gradient-to-br from-red-500 to-amber-500 flex items-center justify-center text-white">
          <Mail className="w-3 h-3" />
        </span>
        <span className="font-heading font-medium">Gmail Priority Sync</span>
      </motion.div>

      <motion.div
        animate={{ y: [-8, 4, -8] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute bottom-16 -left-2 sm:left-12 z-30 hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-dayos-card/90 border border-brand-emerald/40 backdrop-blur-xl shadow-[0_10px_25px_rgba(66,217,160,0.25)] text-xs text-white"
      >
        <span className="w-5 h-5 rounded-md bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center text-white">
          <Wallet className="w-3 h-3" />
        </span>
        <span className="font-heading font-medium">Khata Book · ₹18,420</span>
      </motion.div>

      <motion.div
        animate={{ y: [5, -7, 5] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
        className="absolute bottom-20 right-8 sm:right-20 z-30 hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-dayos-card/90 border border-brand-coral/40 backdrop-blur-xl shadow-[0_10px_25px_rgba(255,128,111,0.25)] text-xs text-white"
      >
        <span className="w-5 h-5 rounded-md bg-gradient-to-br from-purple-500 to-brand-primary flex items-center justify-center text-white">
          <Sparkles className="w-3 h-3" />
        </span>
        <span className="font-heading font-medium">10 Autonomous Agents</span>
      </motion.div>

      {/* Main 3D Floating Laptop Stage */}
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative w-full max-w-4xl rounded-2xl p-2 sm:p-3 bg-gradient-to-b from-white/20 via-white/5 to-white/0 border border-white/20 shadow-[0_30px_100px_-20px_rgba(0,0,0,0.9),0_0_50px_rgba(137,87,255,0.25)] backdrop-blur-2xl"
      >
        {/* Laptop Frame Bezel */}
        <div className="relative rounded-xl overflow-hidden bg-[#0A0D18] border border-white/10">
          {/* Top Window Chrome */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#0D1122] border-b border-white/5">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
              <div className="ml-3 hidden sm:flex items-center gap-1.5 px-3 py-0.5 rounded-md bg-white/5 text-[11px] text-slate-400 font-mono">
                <span className="text-brand-lavender">app.dayos.ai</span>/dashboard
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-300">
              <span className="flex items-center gap-1 text-[11px] text-brand-cyan">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan animate-pulse" />
                Live Sync Active
              </span>
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-brand-primary to-brand-cyan flex items-center justify-center text-[10px] font-bold text-white">
                A
              </div>
            </div>
          </div>

          {/* Laptop Screen Body: Live Mini Dashboard */}
          <div className="p-4 sm:p-6 space-y-4 bg-gradient-to-b from-[#0B0E1E] to-[#090A12]">
            {/* Top Greeting & Status */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/5">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                  Good Morning, Abhishek <span className="text-base">👋</span>
                </h3>
                <p className="text-xs text-slate-400 font-sans">
                  You have 7 tasks, 2 meetings and 1 deadline today.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-300 flex items-center gap-1.5">
                  <span className="text-amber-400">☀️</span> 24°C Patna
                </div>
                <div className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-300">
                  Week 45
                </div>
              </div>
            </div>

            {/* AI Executive Command Ribbon */}
            <div className="p-3.5 rounded-xl bg-gradient-to-r from-brand-primary/20 via-brand-navy to-brand-primary/10 border border-brand-primary/30 flex items-center justify-between gap-3 shadow-[0_0_20px_rgba(137,87,255,0.15)]">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-brand-primary/30 flex items-center justify-center text-brand-lavender shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate font-heading">
                    Ask DAYOS anything...
                  </p>
                  <p className="text-[11px] text-slate-400 truncate hidden sm:block">
                    Plan my day, schedule a meet, add an expense...
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 text-[10px] text-slate-300">
                  Plan my day
                </div>
                <div className="w-8 h-8 rounded-lg bg-brand-primary flex items-center justify-center text-white shadow-[0_0_15px_rgba(137,87,255,0.5)]">
                  <Mic className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Dashboard 3-Column Mini Layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Today's Schedule */}
              <div className="p-3 rounded-xl bg-dayos-card/70 border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-heading font-semibold text-white">Today's Schedule</span>
                  <span className="text-[10px] text-brand-cyan">View Calendar →</span>
                </div>
                <div className="space-y-1.5 text-[11px]">
                  <div className="p-2 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white">DBMS Class</p>
                      <p className="text-[10px] text-slate-400">College · 9:00 AM</p>
                    </div>
                    <span className="px-1.5 py-0.5 rounded text-[9px] bg-blue-500/20 text-blue-300">College</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white">Lexacore Sync</p>
                      <p className="text-[10px] text-slate-400">Meet · 11:00 AM</p>
                    </div>
                    <span className="px-1.5 py-0.5 rounded text-[9px] bg-brand-cyan/20 text-brand-cyan">Meeting</span>
                  </div>
                </div>
              </div>

              {/* Priority Tasks */}
              <div className="p-3 rounded-xl bg-dayos-card/70 border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-heading font-semibold text-white">Priority Tasks</span>
                  <span className="text-[10px] text-slate-400">3 of 7 done</span>
                </div>
                <div className="space-y-1.5 text-[11px]">
                  <div className="p-2 rounded-lg bg-white/5 border border-white/5 flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded border border-brand-primary/50 flex items-center justify-center text-[9px] text-brand-primary">✓</span>
                    <span className="text-white truncate flex-1">Finalize hackathon submission</span>
                    <span className="text-[9px] text-brand-coral px-1 rounded bg-brand-coral/10">High</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white/5 border border-white/5 flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded border border-white/20" />
                    <span className="text-slate-300 truncate flex-1">Complete OS assignment</span>
                    <span className="text-[9px] text-amber-400 px-1 rounded bg-amber-400/10">Med</span>
                  </div>
                </div>
              </div>

              {/* Financial Snapshot */}
              <div className="p-3 rounded-xl bg-dayos-card/70 border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-heading font-semibold text-white">Finance (This Month)</span>
                  <span className="text-[10px] text-brand-emerald">₹18,420 / 25k</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-brand-emerald via-brand-cyan to-brand-primary w-[73%]" />
                </div>
                <div className="grid grid-cols-3 gap-1 pt-1 text-center">
                  <div className="p-1 rounded bg-white/5">
                    <p className="text-[9px] text-slate-400">Spent</p>
                    <p className="text-[10px] font-bold text-brand-coral">₹12.5k</p>
                  </div>
                  <div className="p-1 rounded bg-white/5">
                    <p className="text-[9px] text-slate-400">Income</p>
                    <p className="text-[10px] font-bold text-brand-emerald">₹30k</p>
                  </div>
                  <div className="p-1 rounded bg-white/5">
                    <p className="text-[9px] text-slate-400">Savings</p>
                    <p className="text-[10px] font-bold text-brand-cyan">₹5.4k</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Laptop Base Reflection / Lip */}
        <div className="h-3 w-40 mx-auto bg-gradient-to-b from-white/20 to-white/5 rounded-b-xl border-x border-b border-white/10" />
      </motion.div>

      {/* Floating Companion Mobile Phone on Right with Parallax Z */}
      <motion.div
        style={{
          translateZ: phoneTranslateZ,
          rotateY: useTransform(smoothX, [-0.5, 0.5], [-8, 8]),
        }}
        className="absolute -bottom-6 right-2 sm:right-6 md:right-14 w-44 sm:w-56 md:w-64 rounded-[32px] p-2 bg-gradient-to-b from-white/30 via-white/10 to-white/0 border border-white/25 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.95),0_0_35px_rgba(137,87,255,0.35)] backdrop-blur-2xl z-20 hidden sm:block"
      >
        <div className="relative rounded-[26px] overflow-hidden bg-[#0A0D18] border border-white/15 p-3 space-y-2.5">
          {/* Dynamic Island Notch */}
          <div className="w-16 h-3.5 mx-auto bg-black rounded-full border border-white/10 mb-1" />

          {/* Mobile Header */}
          <div className="flex items-center justify-between text-xs pb-1 border-b border-white/5">
            <span className="font-display font-black text-xs text-gradient-shimmer">DAYOS</span>
            <span className="w-2 h-2 rounded-full bg-brand-emerald animate-ping" />
          </div>

          {/* Mobile AI Bar */}
          <div className="p-2 rounded-xl bg-brand-primary/20 border border-brand-primary/30 flex items-center justify-between">
            <span className="text-[10px] font-semibold text-white">Ask anything...</span>
            <div className="w-5 h-5 rounded-md bg-brand-primary flex items-center justify-center text-white">
              <Mic className="w-3 h-3" />
            </div>
          </div>

          {/* Mobile Agenda List */}
          <div className="space-y-1.5 text-[10px]">
            <div className="p-1.5 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between">
              <span className="text-white truncate">DBMS Class</span>
              <span className="text-slate-400">9:00 AM</span>
            </div>
            <div className="p-1.5 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between">
              <span className="text-white truncate">Team Sync</span>
              <span className="text-brand-cyan">11:00 AM</span>
            </div>
            <div className="p-1.5 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between">
              <span className="text-white truncate">Hackathon Due</span>
              <span className="text-brand-coral">4:00 PM</span>
            </div>
          </div>

          {/* Mobile Navigation Dock */}
          <div className="pt-1 flex items-center justify-around border-t border-white/5 text-[9px] text-slate-400">
            <span className="text-brand-lavender font-semibold">Home</span>
            <span>Calendar</span>
            <div className="w-6 h-6 rounded-full bg-brand-primary text-white flex items-center justify-center text-xs shadow-md">
              +
            </div>
            <span>Finance</span>
            <span>AI</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

