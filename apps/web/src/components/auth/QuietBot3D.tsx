"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

export type BotMood = "sad" | "idle" | "email" | "password" | "happy" | "submitting";

interface QuietBot3DProps {
  mood?: BotMood;
}

export function QuietBot3D({ mood = "sad" }: QuietBot3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [blinking, setBlinking] = useState(false);

  const rawRotX = useMotionValue(0);
  const rawRotY = useMotionValue(0);
  const rawOffsetX = useMotionValue(0);
  const rawOffsetY = useMotionValue(0);
  const rawEyeX = useMotionValue(0);
  const rawEyeY = useMotionValue(0);

  const rotX = useSpring(rawRotX, { stiffness: 130, damping: 18 });
  const rotY = useSpring(rawRotY, { stiffness: 130, damping: 18 });
  const offsetX = useSpring(rawOffsetX, { stiffness: 85, damping: 20 });
  const offsetY = useSpring(rawOffsetY, { stiffness: 85, damping: 20 });
  const eyeX = useSpring(rawEyeX, { stiffness: 220, damping: 24 });
  const eyeY = useSpring(rawEyeY, { stiffness: 220, damping: 24 });

  useEffect(() => {
    if (shouldReduceMotion) return;

    const onPointerMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const dx = (e.clientX - cx) / Math.max(1, window.innerWidth * 0.5);
      const dy = (e.clientY - cy) / Math.max(1, window.innerHeight * 0.5);

      const clampedX = Math.max(-1, Math.min(1, dx));
      const clampedY = Math.max(-1, Math.min(1, dy));

      rawRotY.set(clampedX * 22);
      rawRotX.set(-clampedY * 16);
      rawOffsetX.set(clampedX * 48);
      rawOffsetY.set(clampedY * 26);
      rawEyeX.set(clampedX * 6);
      rawEyeY.set(clampedY * 4);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [shouldReduceMotion, rawRotX, rawRotY, rawOffsetX, rawOffsetY, rawEyeX, rawEyeY]);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const interval = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 140);
    }, 3600);
    return () => clearInterval(interval);
  }, [shouldReduceMotion]);

  const privacyCovered = mood === "password";
  const isSad = mood === "sad";
  const isHappy = mood === "happy" || mood === "submitting";

  const eyeColor = isSad
    ? "#FBBF24"
    : isHappy
    ? "#34D399"
    : "#6EE7B7";

  const statusText =
    mood === "password"
      ? "Eyes covered · Password private"
      : mood === "happy"
      ? "Ready to launch · Click sign in"
      : mood === "sad"
      ? "Waiting for your details..."
      : mood === "email"
      ? "Tracking input · Keep going"
      : mood === "submitting"
      ? "Verifying credentials..."
      : "Quiet Bot · Follows cursor";

  return (
    <div
      ref={containerRef}
      style={{ perspective: "900px" }}
      className="relative flex flex-col items-center justify-center py-6 select-none bg-transparent"
    >
      <motion.div
        style={{
          x: shouldReduceMotion ? 0 : offsetX,
          y: shouldReduceMotion ? 0 : offsetY,
          rotateX: shouldReduceMotion ? 0 : rotX,
          rotateY: shouldReduceMotion ? 0 : rotY,
          transformStyle: "preserve-3d",
        }}
        animate={
          shouldReduceMotion
            ? undefined
            : isHappy
            ? { scale: 1.06 }
            : isSad
            ? { scale: 0.96 }
            : { scale: 1 }
        }
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="relative flex flex-col items-center"
      >
        {/* Antenna */}
        <div className="flex flex-col items-center mb-1">
          <motion.span
            animate={
              shouldReduceMotion
                ? undefined
                : mood === "submitting"
                ? { scale: [1, 1.4, 1], opacity: [0.8, 1, 0.8] }
                : { scale: [1, 1.15, 1] }
            }
            transition={{ repeat: Infinity, duration: mood === "submitting" ? 0.65 : 2.5 }}
            style={{
              backgroundColor: eyeColor,
              boxShadow: `0 0 16px ${eyeColor}`,
            }}
            className="w-3 h-3 rounded-full transition-colors duration-300"
          />
          <span className="w-[2px] h-4 bg-white/30" />
        </div>

        {/* 3D Bot Head */}
        <div
          style={{ transformStyle: "preserve-3d" }}
          className="relative w-36 h-28 rounded-[28px] bg-gradient-to-b from-[#2A2C37] to-[#13141A] border border-white/20 shadow-[0_28px_56px_-12px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.24)] flex items-center justify-center"
        >
          {/* Side Ear Pods */}
          <span className="absolute -left-2.5 w-2.5 h-10 rounded-l-full bg-[#313340] border border-white/15" />
          <span className="absolute -right-2.5 w-2.5 h-10 rounded-r-full bg-[#313340] border border-white/15" />

          {/* Visor Screen */}
          <div className="relative w-28 h-18 py-2.5 rounded-[18px] bg-[#07080B] border border-white/10 overflow-hidden flex flex-col items-center justify-center gap-2 shadow-inner">
            {/* Eyes Row */}
            <div className="flex items-center justify-center gap-5">
              {[0, 1].map((idx) => (
                <motion.div
                  key={idx}
                  style={{
                    x: shouldReduceMotion ? 0 : eyeX,
                    y: shouldReduceMotion ? 0 : eyeY,
                    backgroundColor: eyeColor,
                    boxShadow: `0 0 12px ${eyeColor}`,
                  }}
                  animate={{
                    scaleY: privacyCovered ? 0.12 : blinking ? 0.1 : isHappy ? 0.72 : 1,
                    rotate: isSad ? (idx === 0 ? -14 : 14) : 0,
                  }}
                  transition={{ duration: 0.16 }}
                  className="w-4 h-4 rounded-full"
                />
              ))}
            </div>

            {/* Expressive Mouth (Sad vs Smile vs Neutral) */}
            <svg width="34" height="14" viewBox="0 0 34 14" fill="none">
              <motion.path
                animate={{
                  d: isSad
                    ? "M 5 11 Q 17 2 29 11"
                    : isHappy
                    ? "M 4 3 Q 17 14 30 3"
                    : "M 8 7 Q 17 9 26 7",
                }}
                transition={{ type: "spring", stiffness: 240, damping: 20 }}
                stroke={eyeColor}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>

            {/* Privacy Visor Curtain */}
            <motion.div
              animate={{
                y: privacyCovered ? 0 : 72,
                opacity: privacyCovered ? 1 : 0,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="absolute inset-0 bg-[#1A1B22]/95 border-t border-white/15 flex items-center justify-center text-[10px] font-mono-tabular text-emerald-300"
            >
              PRIVATE
            </motion.div>
          </div>
        </div>

        {/* Soft Floating Shadow */}
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : { scale: [1, 0.9, 1], opacity: [0.45, 0.28, 0.45] }
          }
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          className="mt-4 w-24 h-2.5 rounded-full bg-black/70 blur-sm"
        />
      </motion.div>

      <span className="mt-2 text-[11px] font-mono-tabular text-white/60">
        {statusText}
      </span>
    </div>
  );
}
