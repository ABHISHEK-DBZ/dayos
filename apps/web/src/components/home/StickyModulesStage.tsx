"use client";

import { useState } from "react";
import { ParticleStarCanvas } from "./ParticleStarCanvas";

const ENGINES = [
  {
    code: "01",
    name: "AI Executive Orchestrator",
    metric: "10 agents",
    desc: "Coordinates schedule rebalancing, Khata nudges, and sprint blockers with 1-click human approval.",
  },
  {
    code: "02",
    name: "Khata Peer Lending",
    metric: "₹8,500",
    desc: "Tracks shared flat splits, friend receivables, and WhatsApp settlement drafts in exact paise.",
  },
  {
    code: "03",
    name: "College Attendance Guard",
    metric: "88.3%",
    desc: "Watches Semester 5 lecture logs and warns before any subject dips near the 75% threshold.",
  },
  {
    code: "04",
    name: "Sprint & Hackathon Flow",
    metric: "Sprint 14",
    desc: "Maps engineering milestones, RFC reviews, and team bandwidth into one keyboard-first queue.",
  },
  {
    code: "05",
    name: "Laptop + Android Sync",
    metric: "15ms sync",
    desc: "Pairs the Next.js desktop hub with a native Kotlin Jetpack Compose Android companion.",
  },
  {
    code: "06",
    name: "Trigger–Action Automations",
    metric: "Live rules",
    desc: "Runs background rules across calendar conflicts, incoming tasks, and expense thresholds.",
  },
];

export function StickyModulesStage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = ENGINES[activeIndex];

  return (
    <section
      id="architecture"
      className="theme-paper bg-[#F3F1EB] text-[#0A0A0A] py-20 sm:py-28"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-10">
        <div className="max-w-[44rem] mb-14">
          <h2 className="text-[32px] sm:text-[48px] font-light leading-[1.08] tracking-[-0.03em]">
            Here&apos;s what runs inside,{" "}
            <span className="text-[#0A0A0A]/50">
              and how every module connects.
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 6 cols: Hairline-separated Interactive List */}
          <div className="lg:col-span-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#0A0A0A]/15 text-[12px] font-medium text-[#0A0A0A]/55">
              <span>Engine</span>
              <span>State</span>
            </div>

            <div className="divide-y divide-[#0A0A0A]/12">
              {ENGINES.map((engine, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={engine.code}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => setActiveIndex(idx)}
                    className="w-full py-5 text-left flex items-start justify-between gap-6 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-1.5 h-1.5 transition-colors ${
                            active ? "bg-[#0A0A0A]" : "bg-transparent"
                          }`}
                        />
                        <span
                          className={`text-[18px] sm:text-[20px] font-normal tracking-[-0.015em] transition-colors ${
                            active ? "text-[#0A0A0A]" : "text-[#0A0A0A]/55"
                          }`}
                        >
                          {engine.name}
                        </span>
                      </div>
                      <p
                        className={`pl-4 text-[14px] leading-[1.55] max-w-[44ch] transition-colors ${
                          active ? "text-[#0A0A0A]/75" : "text-[#0A0A0A]/45"
                        }`}
                      >
                        {engine.desc}
                      </p>
                    </div>

                    <span
                      className={`font-mono-tabular text-[15px] shrink-0 pt-0.5 transition-colors ${
                        active ? "text-[#0A0A0A] font-medium" : "text-[#0A0A0A]/45"
                      }`}
                    >
                      {engine.metric}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 6 cols: Sticky Dark 3D Particle Canvas Card */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="relative rounded-[16px] bg-[#000000] text-[#F5F5F2] h-[420px] sm:h-[500px] overflow-hidden border border-black/15 shadow-[0_24px_64px_-20px_rgba(0,0,0,0.3)]">
              {/* + Crosshair Corner Reticles */}
              <span aria-hidden="true" className="absolute top-4 left-4 text-white/35 font-mono-tabular text-[13px] select-none">+</span>
              <span aria-hidden="true" className="absolute top-4 right-4 text-white/35 font-mono-tabular text-[13px] select-none">+</span>
              <span aria-hidden="true" className="absolute bottom-4 left-4 text-white/35 font-mono-tabular text-[13px] select-none">+</span>
              <span aria-hidden="true" className="absolute bottom-4 right-4 text-white/35 font-mono-tabular text-[13px] select-none">+</span>

              {/* Live 3D Particle Point Cloud */}
              <ParticleStarCanvas activeIndex={activeIndex} />

              {/* Bottom-left Caption Pill */}
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 pointer-events-none">
                <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-[8px] bg-white/[0.06] border border-white/10 backdrop-blur-md">
                  <span className="w-1.5 h-1.5 bg-[#D9FECE]" />
                  <span className="font-mono-tabular text-[12px] text-white/60">
                    {current.code} / 06
                  </span>
                  <span className="text-[13px] font-medium text-[#F5F5F2]">
                    {current.name}
                  </span>
                </div>

                <span className="font-mono-tabular text-[12px] text-[#D9FECE]">
                  {current.metric}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
