"use client";

import { useRef, useState } from "react";
import {
  motion,
  MotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Layers } from "lucide-react";

const LAYERS = [
  {
    id: "android",
    code: "01",
    title: "Android Companion",
    subtitle: "Kotlin · Jetpack Compose · Room Offline Sync",
    metric: "15ms sync",
    color: "#10B981",
    zOffset: 135,
  },
  {
    id: "web",
    code: "02",
    title: "Next.js Desktop Shell",
    subtitle: "15 Modules · Keyboard-first · Live Charts",
    metric: "60fps UI",
    color: "#38BDF8",
    zOffset: 45,
  },
  {
    id: "agents",
    code: "03",
    title: "10 AI Specialist Daemons",
    subtitle: "Attendance Guard · Khata Nudger · Conflict Resolver",
    metric: "1-click gate",
    color: "#A78BFA",
    zOffset: -45,
  },
  {
    id: "core",
    code: "04",
    title: "FastAPI + SQLite Core",
    subtitle: "Exact Paise Ledger · Local-First Persistence",
    metric: "Port 8000",
    color: "#F59E0B",
    zOffset: -135,
  },
];

function ExplodedLayerCard({
  layer,
  spread,
  exploded,
  isHovered,
  dimmed,
  onHover,
  shouldReduceMotion,
}: {
  layer: (typeof LAYERS)[number];
  spread: MotionValue<number>;
  exploded: boolean;
  isHovered: boolean;
  dimmed: boolean;
  onHover: (id: string | null) => void;
  shouldReduceMotion: boolean | null;
}) {
  const z = useTransform(spread, (s) => {
    const mult = exploded ? s : 0.16;
    return layer.zOffset * mult + (isHovered ? 24 : 0);
  });

  const transform = useTransform(
    z,
    (zv) => `rotateX(50deg) rotateZ(-26deg) translateZ(${zv}px)`
  );

  return (
    <motion.div
      onMouseEnter={() => onHover(layer.id)}
      onMouseLeave={() => onHover(null)}
      style={{
        transformStyle: "preserve-3d",
        position: "absolute",
        inset: 0,
        transform: shouldReduceMotion
          ? `translateY(${-layer.zOffset * 0.4}px)`
          : transform,
      }}
      animate={{
        scale: isHovered ? 1.05 : 1,
        opacity: dimmed ? 0.45 : 1,
      }}
      transition={{ type: "spring", stiffness: 220, damping: 24 }}
      className="rounded-[16px] p-5 flex flex-col justify-between bg-[#141418]/92 backdrop-blur-md border border-white/15 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.65)] cursor-pointer"
    >
      <div className="flex items-center justify-between text-[12px] font-mono-tabular">
        <span style={{ color: layer.color }}>LAYER {layer.code}</span>
        <span className="text-white/55">{layer.metric}</span>
      </div>
      <div>
        <p className="text-[18px] sm:text-[20px] font-medium text-white">
          {layer.title}
        </p>
        <p className="text-[12px] text-white/60 mt-0.5">{layer.subtitle}</p>
      </div>
    </motion.div>
  );
}

export function Exploded3DStack() {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [exploded, setExploded] = useState(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "center center"],
  });

  const scrollSpread = useSpring(
    useTransform(scrollYProgress, [0, 1], [0.15, 1]),
    { stiffness: 110, damping: 22 }
  );

  return (
    <section
      ref={containerRef}
      className="bg-[var(--bg-canvas)] text-[var(--text-primary)] py-20 sm:py-32 border-t border-[var(--border-subtle)] overflow-hidden transition-colors duration-200"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <h2 className="text-[40px] sm:text-[56px] font-medium leading-[0.95] tracking-[-0.04em]">
              Four layers.{" "}
              <span className="text-[var(--text-muted)]">Zero silos.</span>
            </h2>
            <p className="text-[16px] text-[var(--text-secondary)] leading-[1.55]">
              Scroll to expand the 3D stack—watch how the SQLite engine, AI
              specialist daemons, desktop shell, and Android companion separate
              in space.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setExploded((prev) => !prev)}
            className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] text-[14px] font-medium btn-press btn-shine hover:opacity-95"
          >
            <Layers className="w-4 h-4" strokeWidth={1.75} />
            <span>{exploded ? "Collapse 3D stack" : "Explode 3D layers"}</span>
          </button>

          <div className="divide-y divide-[var(--border-subtle)] pt-2">
            {LAYERS.map((layer) => {
              const active = hoveredId === layer.id;
              return (
                <div
                  key={layer.id}
                  onMouseEnter={() => setHoveredId(layer.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`py-3 flex items-center justify-between gap-4 transition-opacity cursor-pointer ${
                    hoveredId && !active ? "opacity-45" : "opacity-100"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: layer.color }}
                    />
                    <div>
                      <p className="text-[14px] font-medium">{layer.title}</p>
                      <p className="text-[12px] text-[var(--text-muted)]">
                        {layer.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-[12px] text-[var(--text-muted)]">
                    {layer.metric}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div
            style={{ perspective: "1200px" }}
            className="relative rounded-[20px] bg-[#0B0B0D] border border-white/10 h-[440px] sm:h-[520px] flex items-center justify-center overflow-hidden shadow-[0_24px_64px_-20px_rgba(0,0,0,0.4)]"
          >
            <div className="relative w-[240px] sm:w-[320px] h-[180px] sm:h-[220px] flex items-center justify-center">
              {LAYERS.map((layer) => (
                <ExplodedLayerCard
                  key={layer.id}
                  layer={layer}
                  spread={scrollSpread}
                  exploded={exploded}
                  isHovered={hoveredId === layer.id}
                  dimmed={Boolean(hoveredId && hoveredId !== layer.id)}
                  onHover={setHoveredId}
                  shouldReduceMotion={shouldReduceMotion}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
