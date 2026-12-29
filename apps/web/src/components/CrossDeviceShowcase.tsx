"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Smartphone,
  Laptop,
  CheckCircle2,
  Circle,
  Clock,
  Sparkles,
  Wallet,
  GraduationCap,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  CreditCard,
  Mic,
  Volume2,
  Share2,
  RefreshCw,
  Bell,
  Search,
  ChevronRight,
  Calendar,
  Layers,
  Zap,
  Play,
  Pin,
  Check,
} from "lucide-react";

interface SharedTask {
  id: string;
  title: string;
  category: "Hackathon" | "College" | "Khata";
  time: string;
  done: boolean;
}

export function CrossDeviceShowcase() {
  const [deviceMode, setDeviceMode] = useState<"dual" | "laptop" | "phone">("dual");
  const [isSyncing, setIsSyncing] = useState(false);
  const [voicePulse, setVoicePulse] = useState(false);

  // Synchronized tasks across laptop and phone
  const [tasks, setTasks] = useState<SharedTask[]>([
    {
      id: "t1",
      title: "Finalize hackathon submission & video pitch",
      category: "Hackathon",
      time: "4:00 PM",
      done: true,
    },
    {
      id: "t2",
      title: "Attend DBMS Lecture (Room 204)",
      category: "College",
      time: "9:00 AM",
      done: true,
    },
    {
      id: "t3",
      title: "Settle Ralph's cloud server split (₹2,640)",
      category: "Khata",
      time: "1:30 PM",
      done: false,
    },
    {
      id: "t4",
      title: "Review Lexacore multi-agent architecture RFC",
      category: "Hackathon",
      time: "7:00 PM",
      done: false,
    },
  ]);

  const toggleTask = (id: string) => {
    setIsSyncing(true);
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
    setTimeout(() => setIsSyncing(false), 600);
  };

  const triggerVoiceAssistant = () => {
    setVoicePulse(true);
    setTimeout(() => setVoicePulse(false), 2400);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-12">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EBF5FE] dark:bg-sky-950 text-sky-800 dark:text-sky-300 text-xs font-bold uppercase tracking-wider mb-3">
          <Layers className="w-3.5 h-3.5" />
          <span>Cross-Platform Ecosystem</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#12141D] dark:text-[#F7F8FC] mb-4">
          One continuous brain across Laptop & Android.
        </h2>
        <p className="text-sm sm:text-base text-[#4E5266] dark:text-[#C4C7D7] leading-relaxed">
          Start your morning on the <strong>Android mobile companion</strong> while walking to campus. Dive into the deep <strong>Executive Laptop Dashboard</strong> for sprint planning. Everything updates in real time with sub-15ms local sync.
        </p>

        {/* Device Switcher Pills */}
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            onClick={() => setDeviceMode("dual")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
              deviceMode === "dual"
                ? "bg-[#13141A] text-white shadow-md scale-105"
                : "bg-white dark:bg-[#1E202C] text-[#4E5266] dark:text-[#C4C7D7] border border-black/5 hover:bg-black/5"
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            <span>💻 + 📱 Dual Synchronized View</span>
          </button>

          <button
            onClick={() => setDeviceMode("laptop")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
              deviceMode === "laptop"
                ? "bg-[#13141A] text-white shadow-md scale-105"
                : "bg-white dark:bg-[#1E202C] text-[#4E5266] dark:text-[#C4C7D7] border border-black/5 hover:bg-black/5"
            }`}
          >
            <Laptop className="w-3.5 h-3.5 text-sky-400" />
            <span>Laptop Dashboard Focus</span>
          </button>

          <button
            onClick={() => setDeviceMode("phone")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
              deviceMode === "phone"
                ? "bg-[#13141A] text-white shadow-md scale-105"
                : "bg-white dark:bg-[#1E202C] text-[#4E5266] dark:text-[#C4C7D7] border border-black/5 hover:bg-black/5"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
            <span>Android Phone Frontend Focus</span>
          </button>
        </div>

        {/* Live Synchronization Status Indicator */}
        <div className="flex items-center justify-center gap-2 mt-4 text-xs text-[#8E92A4]">
          <span
            className={`w-2 h-2 rounded-full ${
              isSyncing ? "bg-amber-400 animate-spin" : "bg-emerald-500 animate-pulse"
            }`}
          />
          <span className="font-medium">
            {isSyncing ? "Syncing changes over WebSocket & SQLite..." : "Interactive: Click any task on laptop or phone to test live dual-screen sync"}
          </span>
        </div>
      </div>

      {/* STAGE CONTAINER WITH 3D DEPTH */}
      <div className="relative w-full flex items-center justify-center py-6">
        
        {/* Ambient Back Glows */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-[#E8F8EE]/60 dark:bg-emerald-950/20 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-[#F4ECFB]/70 dark:bg-purple-950/20 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center justify-center">

          {/* ======================================================== */}
          {/* LAPTOP FRAME (DESKTOP EXECUTIVE DASHBOARD)               */}
          {/* ======================================================== */}
          {(deviceMode === "dual" || deviceMode === "laptop") && (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className={`${
                deviceMode === "laptop"
                  ? "lg:col-span-12 max-w-5xl mx-auto"
                  : "lg:col-span-8"
              } w-full transition-all`}
            >
              {/* Laptop Shell Outer Bezel */}
              <div className="bg-[#1A1C23] dark:bg-[#111217] rounded-t-[28px] sm:rounded-t-[32px] p-2 sm:p-3 pb-0 shadow-2xl border border-white/10 relative">
                
                {/* Laptop Camera Notch & Bezel Strip */}
                <div className="h-4 flex items-center justify-center relative mb-1">
                  <div className="w-16 h-2 rounded-b-md bg-[#111217] flex items-center justify-center">
                    <span className="w-1 h-1 rounded-full bg-emerald-500/80 inline-block mr-1" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2A2E3D] inline-block" />
                  </div>
                </div>

                {/* Laptop Screen Glass Surface */}
                <div className="bg-[#F5F6F9] dark:bg-[#161822] rounded-t-xl overflow-hidden border border-black/10 dark:border-white/10 min-h-[460px] sm:min-h-[520px] p-4 sm:p-5 flex flex-col justify-between text-[#12141D] dark:text-[#F7F8FC]">
                  
                  {/* Top Bar inside Laptop (Dei Inspired) */}
                  <div className="bg-[#13141A] text-white rounded-xl px-4 py-2.5 mb-4 flex items-center justify-between shadow-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-xs tracking-tight">DAYOS Executive</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                        Laptop Terminal
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="hidden sm:flex items-center gap-1.5 bg-white/10 px-2.5 py-0.5 rounded-full text-[10px] text-white/70">
                        <Search className="w-3 h-3" />
                        <span>Quick Search...</span>
                      </div>
                      <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-[9px] font-bold text-white">
                        AV
                      </div>
                    </div>
                  </div>

                  {/* Laptop Dashboard Content (Pastel Asymmetric Columns) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1">
                    
                    {/* Left & Middle Column (8 cols) */}
                    <div className="md:col-span-8 space-y-3.5">
                      
                      {/* Metric Pills (Dei Style) */}
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-bold text-base flex items-center gap-1.5">
                            <span>Today&apos;s Intelligence Plan</span>
                            <span className="text-sm">⏱️</span>
                          </h4>
                          <p className="text-[10px] text-[#8E92A4]">Synchronized with Android Companion</p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-1 rounded-xl bg-[#EBF5FE] dark:bg-sky-950 text-sky-900 dark:text-sky-200 text-[10px] font-extrabold border border-[#CEE7FE]">
                            26 Total
                          </span>
                          <span className="px-2 py-1 rounded-xl bg-[#E8F8EE] dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200 text-[10px] font-extrabold border border-[#C4F0D3]">
                            {tasks.filter((t) => t.done).length} Done 🎉
                          </span>
                        </div>
                      </div>

                      {/* Interactive Task Cards with Live Checkbox */}
                      <div className="space-y-2">
                        {tasks.map((task) => (
                          <div
                            key={task.id}
                            onClick={() => toggleTask(task.id)}
                            className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                              task.done
                                ? "bg-[#E8F8EE]/60 border-[#C4F0D3] dark:bg-emerald-950/20"
                                : "bg-white dark:bg-[#1E202C] border-black/5 dark:border-white/5 hover:border-indigo-400"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <button
                                aria-label="Toggle task"
                                className={`w-5 h-5 rounded-lg flex items-center justify-center transition-colors ${
                                  task.done
                                    ? "bg-emerald-600 text-white"
                                    : "border border-[#8E92A4] hover:border-indigo-600"
                                }`}
                              >
                                {task.done && <Check className="w-3 h-3 stroke-[3]" />}
                              </button>
                              <div>
                                <p
                                  className={`text-xs font-semibold ${
                                    task.done
                                      ? "line-through text-[#8E92A4]"
                                      : "text-[#12141D] dark:text-[#F7F8FC]"
                                  }`}
                                >
                                  {task.title}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5 text-[9px] text-[#8E92A4]">
                                  <span>{task.category}</span>
                                  <span>•</span>
                                  <span className="flex items-center gap-0.5">
                                    <Clock className="w-2.5 h-2.5" /> {task.time}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                task.done
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-slate-100 dark:bg-slate-800 text-[#4E5266] dark:text-[#C4C7D7]"
                              }`}
                            >
                              {task.done ? "Synced ✓" : "Pending"}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Fenco Finance Mini Bar */}
                      <div className="p-3 rounded-2xl bg-white dark:bg-[#1E202C] border border-black/5 dark:border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-xl bg-[#EBF5FE] text-sky-700 flex items-center justify-center font-bold text-xs">
                            <Wallet className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <p className="text-[10px] text-[#8E92A4] font-medium">Liquid Balance</p>
                            <p className="text-xs font-extrabold text-[#12141D] dark:text-[#F7F8FC]">₹48,729.61</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 text-[10px]">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                            ↑ 14%
                          </span>
                          <span className="text-[#8E92A4]">Nov–Mar Flow</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Column (4 cols) - Dei "My Events" with Mint Sticky Note */}
                    <div className="md:col-span-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold flex items-center gap-1">
                          <span>My Events</span>
                          <span className="text-xs">🫡</span>
                        </span>
                        <span className="text-[9px] text-[#8E92A4]">Today</span>
                      </div>

                      {/* Lavender Lecture Card */}
                      <div className="pastel-card-lavender rounded-2xl p-2.5 text-xs">
                        <p className="font-bold text-purple-950 dark:text-purple-100 text-[11px]">
                          DBMS Class • Room 204
                        </p>
                        <p className="text-[9px] text-purple-900/80 dark:text-purple-200/80 mt-0.5">
                          Attendance: 88.3% (Safe)
                        </p>
                      </div>

                      {/* Baby Blue Hackathon Review */}
                      <div className="pastel-card-blue rounded-2xl p-2.5 text-xs">
                        <p className="font-bold text-sky-950 dark:text-sky-100 text-[11px]">
                          Hackathon Review Sync
                        </p>
                        <p className="text-[9px] text-sky-900/80 dark:text-sky-200/80 mt-0.5">
                          Discord Voice • 4:00 PM
                        </p>
                      </div>

                      {/* Dei Tilted Sticky Note */}
                      <div className="pastel-card-mint rounded-2xl p-2.5 text-xs rotate-[-2deg] shadow-xs border border-[#C4F0D3]">
                        <div className="flex items-center gap-1 mb-1">
                          <Pin className="w-2.5 h-2.5 text-emerald-700" />
                          <span className="text-[9px] font-bold text-emerald-950 dark:text-emerald-100 uppercase">
                            Sticky Note
                          </span>
                        </div>
                        <p className="text-[10px] text-emerald-900 dark:text-emerald-200 font-medium">
                          &quot;Finalize Android Compose release build & demo video.&quot;
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Laptop Bottom Status Bar */}
                  <div className="pt-2 mt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[9px] text-[#8E92A4]">
                    <span>DAYOS Desktop Engine v2.4</span>
                    <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Connected to Android App
                    </span>
                  </div>
                </div>
              </div>

              {/* Laptop Keyboard Base & Hinge */}
              <div className="bg-[#232732] dark:bg-[#181920] h-4 sm:h-5 rounded-b-xl border-t border-white/10 shadow-xl flex items-center justify-center relative">
                <div className="w-20 sm:w-28 h-1 rounded-full bg-white/20" />
              </div>
            </motion.div>
          )}

          {/* ======================================================== */}
          {/* ANDROID PHONE FRAME (MOBILE JETPACK COMPOSE FRONTEND)    */}
          {/* ======================================================== */}
          {(deviceMode === "dual" || deviceMode === "phone") && (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className={`${
                deviceMode === "phone"
                  ? "lg:col-span-12 max-w-sm mx-auto"
                  : "lg:col-span-4 max-w-sm mx-auto"
              } w-full`}
            >
              {/* Android Phone Hardware Chassis */}
              <div className="bg-[#121318] rounded-[44px] sm:rounded-[48px] p-2.5 shadow-2xl border-[3px] border-[#2E3240] relative overflow-hidden ring-1 ring-white/10">
                
                {/* Physical Power & Volume Buttons Representation */}
                <div className="absolute -left-[5px] top-24 w-1 h-8 bg-[#2E3240] rounded-l-md" />
                <div className="absolute -left-[5px] top-36 w-1 h-12 bg-[#2E3240] rounded-l-md" />
                <div className="absolute -right-[5px] top-28 w-1 h-14 bg-[#2E3240] rounded-r-md" />

                {/* Android Screen Glass Canvas */}
                <div className="bg-[#F5F6F9] dark:bg-[#161822] rounded-[38px] sm:rounded-[40px] overflow-hidden border border-black/10 dark:border-white/10 flex flex-col justify-between min-h-[550px] p-4 text-[#12141D] dark:text-[#F7F8FC] relative">
                  
                  {/* Top Android Status Bar with Punch-hole Camera */}
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#4E5266] dark:text-[#C4C7D7] px-2 pt-1 mb-3">
                    <span>9:41 AM</span>
                    {/* Punch-hole camera */}
                    <div className="w-3.5 h-3.5 rounded-full bg-black border border-white/20 flex items-center justify-center">
                      <div className="w-1 h-1 rounded-full bg-indigo-950" />
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px]">
                      <span>5G</span>
                      <span>100%</span>
                    </div>
                  </div>

                  {/* Android Top Header */}
                  <div className="flex items-center justify-between mb-3 px-1">
                    <div>
                      <p className="text-[10px] text-[#8E92A4] font-medium">Android Jetpack Compose</p>
                      <h4 className="font-extrabold text-sm">DAYOS Mobile</h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={triggerVoiceAssistant}
                        className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-transform"
                      >
                        <Mic className="w-3.5 h-3.5" />
                      </button>
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-[10px] font-bold text-white shadow-xs">
                        AV
                      </div>
                    </div>
                  </div>

                  {/* AI Voice Secretary Notification Pill */}
                  <AnimatePresence>
                    {voicePulse && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mb-3 p-2.5 rounded-2xl bg-[#13141A] text-white text-xs shadow-lg flex items-center gap-2.5 border border-purple-500/30"
                      >
                        <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
                        <div className="flex-1">
                          <p className="text-[10px] font-bold text-purple-300">AI Voice Assistant</p>
                          <p className="text-[10px] text-white/80">
                            &quot;Rescheduled focus session to 7 PM. DBMS class is up next.&quot;
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Android Quick Glance Widgets */}
                  <div className="space-y-2.5 flex-1">
                    
                    {/* College Next Lecture Widget (HomeScreen.kt Compose replica) */}
                    <div className="pastel-card-mint rounded-2xl p-3 border border-[#C4F0D3] shadow-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                          Next Class • 9:00 AM
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-700 text-white font-bold">
                          88.3% Safe
                        </span>
                      </div>
                      <p className="font-bold text-xs text-emerald-950 dark:text-emerald-100">
                        DBMS Class (Room 204)
                      </p>
                      <p className="text-[10px] text-emerald-900/80 dark:text-emerald-200/80 mt-0.5">
                        Relational Algebra & Normalization
                      </p>
                    </div>

                    {/* Khata Quick Action Pill */}
                    <div className="pastel-card-lavender rounded-2xl p-3 border border-[#E7D6F8] shadow-xs flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 dark:text-purple-300">
                          Khata Receivable
                        </span>
                        <p className="font-bold text-xs text-purple-950 dark:text-purple-100">
                          Ralph: ₹2,640 Due
                        </p>
                        <p className="text-[9px] text-purple-900/80 dark:text-purple-200/80">Cloud Server Split</p>
                      </div>
                      <button className="px-2.5 py-1.5 rounded-xl bg-[#13141A] text-white text-[10px] font-bold flex items-center gap-1 shadow-xs hover:bg-black">
                        <span>Nudge</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </button>
                    </div>

                    {/* Priority Tasks List (Shared with Laptop) */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5 px-1">
                        <span className="text-[11px] font-bold text-[#12141D] dark:text-[#F7F8FC]">
                          Priority Tasks
                        </span>
                        <span className="text-[9px] text-[#8E92A4]">Tap to sync</span>
                      </div>

                      <div className="space-y-1.5">
                        {tasks.slice(0, 3).map((task) => (
                          <div
                            key={task.id}
                            onClick={() => toggleTask(task.id)}
                            className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-xs ${
                              task.done
                                ? "bg-[#E8F8EE]/70 border-[#C4F0D3]"
                                : "bg-white dark:bg-[#1E202C] border-black/5 dark:border-white/5"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-4 h-4 rounded-md flex items-center justify-center ${
                                  task.done
                                    ? "bg-emerald-600 text-white"
                                    : "border border-[#8E92A4]"
                                }`}
                              >
                                {task.done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </span>
                              <span
                                className={`text-[10px] font-semibold line-clamp-1 ${
                                  task.done
                                    ? "line-through text-[#8E92A4]"
                                    : "text-[#12141D] dark:text-[#F7F8FC]"
                                }`}
                              >
                                {task.title}
                              </span>
                            </div>
                            <span className="text-[9px] text-[#8E92A4] font-medium">{task.time}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Android Bottom Navigation Bar (Compose Scaffold style) */}
                  <div className="pt-2 mt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-around text-[#8E92A4]">
                    <div className="flex flex-col items-center gap-0.5 text-indigo-600 dark:text-indigo-400">
                      <Layers className="w-3.5 h-3.5" />
                      <span className="text-[8px] font-bold">Home</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5 hover:text-indigo-600 cursor-pointer">
                      <Calendar className="w-3.5 h-3.5" />
                      <span className="text-[8px]">Schedule</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5 hover:text-indigo-600 cursor-pointer">
                      <Wallet className="w-3.5 h-3.5" />
                      <span className="text-[8px]">Khata</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5 hover:text-indigo-600 cursor-pointer">
                      <Mic className="w-3.5 h-3.5" />
                      <span className="text-[8px]">Voice AI</span>
                    </div>
                  </div>

                  {/* Android Gesture Bar */}
                  <div className="flex justify-center pt-2">
                    <div className="w-24 h-1 rounded-full bg-black/30 dark:bg-white/30" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

