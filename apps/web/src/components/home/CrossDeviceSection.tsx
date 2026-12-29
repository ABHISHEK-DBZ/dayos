"use client";

import { useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Check, Laptop, Mic, Smartphone } from "lucide-react";

interface SharedTask {
  id: string;
  title: string;
  domain: "Hackathon" | "College" | "Khata";
  time: string;
  done: boolean;
}

const INITIAL_TASKS: SharedTask[] = [
  {
    id: "t1",
    title: "Finalize hackathon submission and video pitch",
    domain: "Hackathon",
    time: "16:00",
    done: true,
  },
  {
    id: "t2",
    title: "Attend DBMS lecture in Room 204",
    domain: "College",
    time: "09:00",
    done: true,
  },
  {
    id: "t3",
    title: "Settle Ralph's cloud server split (₹2,640)",
    domain: "Khata",
    time: "13:30",
    done: false,
  },
  {
    id: "t4",
    title: "Review multi-agent architecture RFC",
    domain: "Hackathon",
    time: "19:00",
    done: false,
  },
];

const SWATCHES = [
  { name: "Obsidian", bg: "#0B0B0D" },
  { name: "Emerald", bg: "#052E16" },
  { name: "Cobalt", bg: "#0F172A" },
  { name: "Crimson", bg: "#450A0A" },
];

type DeviceMode = "dual" | "laptop" | "phone";

export function CrossDeviceSection() {
  const stageRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [mode, setMode] = useState<DeviceMode>("dual");
  const [tasks, setTasks] = useState<SharedTask[]>(INITIAL_TASKS);
  const [swatchIdx, setSwatchIdx] = useState(0);
  const [syncRate, setSyncRate] = useState(96);
  const [voiceActive, setVoiceActive] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "center center"],
  });

  const settleX = useSpring(useTransform(scrollYProgress, [0, 1], [10, 0]), {
    stiffness: 120,
    damping: 22,
  });

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: -ny * 4, y: nx * 5 });
  };

  const completed = tasks.filter((t) => t.done).length;
  const activeSwatch = SWATCHES[swatchIdx];

  return (
    <section
      id="devices"
      className="bg-[var(--bg-canvas)] text-[var(--text-primary)] border-t border-[var(--border-subtle)] py-20 sm:py-28 transition-colors duration-200 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left 7 cols: Realistic 3D Laptop + Android Hardware Models */}
          <div
            ref={stageRef}
            onPointerMove={onPointerMove}
            onPointerLeave={() => setTilt({ x: 0, y: 0 })}
            style={{ perspective: "1300px" }}
            className="lg:col-span-7"
          >
            <motion.div
              style={{
                backgroundColor: activeSwatch.bg,
                transformStyle: "preserve-3d",
                rotateX: shouldReduceMotion ? 0 : settleX,
              }}
              animate={
                shouldReduceMotion
                  ? undefined
                  : { rotateX: tilt.x, rotateY: tilt.y }
              }
              transition={{ type: "spring", stiffness: 120, damping: 22 }}
              className="rounded-[24px] p-5 sm:p-8 transition-colors duration-300 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.45)] border border-white/10"
            >
              <div
                className={`grid gap-6 items-end ${
                  mode === "dual" ? "grid-cols-1 sm:grid-cols-12" : "grid-cols-1"
                }`}
              >
                {/* Realistic 3D Laptop Chassis */}
                {(mode === "dual" || mode === "laptop") && (
                  <div
                    className={`${
                      mode === "dual" ? "sm:col-span-8" : "w-full"
                    }`}
                  >
                    {/* Lid / Aluminum Bezel */}
                    <div className="rounded-t-[16px] bg-[#161619] p-2.5 pb-3 border border-white/15 shadow-2xl">
                      {/* Webcam Notch */}
                      <div className="flex items-center justify-center pb-2">
                        <span className="w-12 h-2 rounded-full bg-black border border-white/10 flex items-center justify-center">
                          <span className="w-1 h-1 rounded-full bg-emerald-400/70" />
                        </span>
                      </div>

                      {/* Screen Display */}
                      <div className="rounded-[10px] bg-white text-[#1D1D1F] overflow-hidden border border-black/15">
                        <div className="h-9 px-3.5 border-b border-[#1D1D1F]/10 bg-[#F5F5F7] flex items-center justify-between text-[11px]">
                          <span className="flex items-center gap-1.5 font-semibold">
                            <Laptop className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>DAYOS Desktop</span>
                          </span>
                          <span className="font-mono-tabular text-[#6E6E73]">
                            {completed}/{tasks.length} synced
                          </span>
                        </div>

                        {/* Mini KPI Strip */}
                        <div className="grid grid-cols-3 gap-2 p-3 bg-[#F5F5F7]/60 border-b border-[#1D1D1F]/10">
                          <div className="rounded-[8px] bg-white p-2 border border-[#1D1D1F]/10">
                            <span className="text-[10px] text-[#6E6E73] block">Liquid</span>
                            <span className="text-[13px] font-semibold font-mono-tabular">₹48,729</span>
                          </div>
                          <div className="rounded-[8px] bg-white p-2 border border-[#1D1D1F]/10">
                            <span className="text-[10px] text-[#6E6E73] block">Khata</span>
                            <span className="text-[13px] font-semibold font-mono-tabular text-emerald-700">+₹8,500</span>
                          </div>
                          <div className="rounded-[8px] bg-white p-2 border border-[#1D1D1F]/10">
                            <span className="text-[10px] text-[#6E6E73] block">CS402</span>
                            <span className="text-[13px] font-semibold font-mono-tabular">88.3%</span>
                          </div>
                        </div>

                        {/* Task Rows */}
                        <div className="divide-y divide-[#1D1D1F]/10">
                          {tasks.map((task) => (
                            <button
                              key={task.id}
                              type="button"
                              onClick={() => toggleTask(task.id)}
                              aria-pressed={task.done}
                              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#F5F5F7] transition-colors btn-press"
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`w-3.5 h-3.5 rounded-[4px] border flex items-center justify-center shrink-0 ${
                                    task.done
                                      ? "bg-[#1D1D1F] border-[#1D1D1F] text-white"
                                      : "border-[#6E6E73]"
                                  }`}
                                >
                                  {task.done && <Check className="w-2.5 h-2.5" strokeWidth={2.5} />}
                                </span>
                                <span
                                  className={`text-[12px] truncate ${
                                    task.done
                                      ? "line-through text-[#6E6E73]"
                                      : "text-[#1D1D1F] font-medium"
                                  }`}
                                >
                                  {task.title}
                                </span>
                              </span>
                              <span className="font-mono-tabular text-[10px] text-[#6E6E73] shrink-0">
                                {task.time}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* 3D Angled Metallic Keyboard Deck + Trackpad Lip */}
                    <div
                      style={{
                        transform: "perspective(500px) rotateX(28deg)",
                        transformOrigin: "top center",
                      }}
                      className="mx-auto w-[104%] -ml-[2%] h-7 rounded-b-[12px] bg-gradient-to-b from-[#3A3A40] to-[#1F1F24] border-x border-b border-white/15 flex flex-col items-center justify-center gap-1 shadow-xl"
                    >
                      <div className="w-[70%] h-1.5 rounded-[2px] bg-black/45" />
                      <div className="w-16 h-1.5 rounded-full bg-white/15" />
                    </div>
                  </div>
                )}

                {/* Realistic 3D Android Phone Frame */}
                {(mode === "dual" || mode === "phone") && (
                  <motion.div
                    style={{
                      transform:
                        mode === "dual" && !shouldReduceMotion
                          ? "rotateY(-8deg)"
                          : undefined,
                    }}
                    className={`${
                      mode === "dual" ? "sm:col-span-4" : "max-w-[290px] mx-auto w-full"
                    } rounded-[28px] bg-gradient-to-b from-[#2A2A30] to-[#121215] p-2 border border-white/20 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.65)]`}
                  >
                    {/* Punch-hole Camera + Status Bar */}
                    <div className="flex items-center justify-between px-3 py-1.5 text-[9px] font-mono-tabular text-white/75">
                      <span>17:55</span>
                      <span className="w-2 h-2 rounded-full bg-black border border-white/25" />
                      <span>5G · {syncRate}%</span>
                    </div>

                    <div className="rounded-[20px] bg-white text-[#1D1D1F] p-3 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold">
                        <span className="flex items-center gap-1.5">
                          <Smartphone className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>Android</span>
                        </span>
                        <span className="font-mono-tabular text-[10px] text-emerald-700">
                          15ms
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setVoiceActive((prev) => !prev)}
                        className="w-full rounded-[10px] bg-[#F0F0F2] p-2.5 flex items-center justify-between text-left btn-press"
                      >
                        <span className="text-[11px] font-medium truncate">
                          {voiceActive ? "Listening: ₹600 split..." : "Quick voice capture"}
                        </span>
                        <Mic
                          className={`w-3.5 h-3.5 shrink-0 ${
                            voiceActive ? "text-emerald-700" : "text-[#1D1D1F]"
                          }`}
                          strokeWidth={1.75}
                        />
                      </button>

                      {voiceActive && (
                        <div className="flex items-center justify-center gap-1 h-4">
                          {[8, 14, 10, 16, 9].map((h, idx) => (
                            <motion.span
                              key={idx}
                              animate={
                                shouldReduceMotion
                                  ? undefined
                                  : { scaleY: [0.4, 1, 0.5] }
                              }
                              transition={{
                                repeat: Infinity,
                                duration: 0.65,
                                delay: idx * 0.08,
                              }}
                              style={{ height: `${h}px`, transformOrigin: "center" }}
                              className="w-1 rounded-full bg-emerald-600"
                            />
                          ))}
                        </div>
                      )}

                      <div className="divide-y divide-[#1D1D1F]/10">
                        {tasks.slice(0, 3).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => toggleTask(t.id)}
                            className="w-full py-2 flex items-center gap-2 text-left text-[11px]"
                          >
                            <span
                              className={`w-3 h-3 rounded-[3px] border flex items-center justify-center shrink-0 ${
                                t.done
                                  ? "bg-[#1D1D1F] border-[#1D1D1F] text-white"
                                  : "border-[#6E6E73]"
                              }`}
                            >
                              {t.done && <Check className="w-2 h-2" strokeWidth={2.5} />}
                            </span>
                            <span
                              className={`truncate ${
                                t.done ? "line-through text-[#6E6E73]" : "text-[#1D1D1F]"
                              }`}
                            >
                              {t.title}
                            </span>
                          </button>
                        ))}
                      </div>

                      <div className="pt-1 flex justify-center">
                        <span className="w-12 h-1 rounded-full bg-[#1D1D1F]/25" />
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Right 5 cols: Controls */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <h2 className="text-[40px] sm:text-[56px] font-medium leading-[0.94] tracking-[-0.04em]">
                Laptop &amp; Android.
                <br />
                <span className="text-[var(--text-muted)]">One live state.</span>
              </h2>
              <p className="text-[16px] font-medium leading-[1.45] text-[var(--text-muted)] max-w-[30rem]">
                Tap any task in either 3D device to test real-time cross-device
                synchronization.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Device layout mode"
              className="inline-flex p-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-card)] pm-caption-shadow"
            >
              {(
                [
                  { id: "dual", label: "Dual" },
                  { id: "laptop", label: "Laptop" },
                  { id: "phone", label: "Android" },
                ] as const
              ).map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(tab.id)}
                    className={`relative px-5 h-9 rounded-full text-[14px] font-medium btn-press ${
                      active ? "text-[var(--bg-canvas)]" : "text-[var(--text-primary)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="pm-device-pill"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 300, damping: 28 }
                        }
                        className="absolute inset-0 rounded-full bg-[var(--text-primary)]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 max-w-[300px]">
              <div className="relative h-14 rounded-full bg-[var(--bg-surface)] border border-[var(--border-card)] pm-caption-shadow overflow-hidden flex items-center justify-between px-5">
                <div
                  className="absolute inset-y-1.5 left-1.5 rounded-full bg-[var(--bg-subtle)] transition-all duration-150"
                  style={{ width: `calc(${syncRate}% - 12px)` }}
                />
                <span className="relative z-10 text-[15px] font-medium text-[var(--text-primary)]">
                  Sync priority
                </span>
                <span className="relative z-10 text-[18px] font-semibold font-mono-tabular text-[var(--text-primary)]">
                  {syncRate}%
                </span>
                <input
                  type="range"
                  min={25}
                  max={100}
                  value={syncRate}
                  onChange={(e) => setSyncRate(Number(e.target.value))}
                  aria-label="Sync priority percentage"
                  className="absolute inset-0 opacity-0 cursor-pointer z-20"
                />
              </div>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-3 text-[14px] font-medium">
                <span className="px-2.5 py-0.5 rounded-full border border-[var(--text-primary)] text-[var(--text-primary)] font-mono-tabular text-[12px]">
                  01
                </span>
                <span>Stage theme</span>
              </div>

              <div className="flex items-center gap-3">
                {SWATCHES.map((sw, idx) => (
                  <button
                    key={sw.name}
                    type="button"
                    aria-label={`Select ${sw.name} hardware frame`}
                    onClick={() => setSwatchIdx(idx)}
                    style={{ backgroundColor: sw.bg }}
                    className={`w-9 h-9 rounded-full border-2 transition-transform btn-press ${
                      swatchIdx === idx
                        ? "border-[var(--text-primary)] scale-110"
                        : "border-white/50 shadow-sm"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
