"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

export function CursorAura() {
  const shouldReduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);

  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const auraX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.6 });
  const auraY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.6 });

  const dotX = useSpring(mouseX, { stiffness: 450, damping: 32 });
  const dotY = useSpring(mouseY, { stiffness: 450, damping: 32 });

  useEffect(() => {
    if (shouldReduceMotion) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;
    setEnabled(true);

    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest("a, button, input, [role='tab'], [data-interactive]")
      );
      setHoveringInteractive(interactive);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mouseX, mouseY, shouldReduceMotion]);

  if (!enabled || shouldReduceMotion) return null;

  return (
    <>
      {/* Soft spring-lagged ambient spotlight */}
      <motion.div
        aria-hidden="true"
        style={{
          left: auraX,
          top: auraY,
          transform: "translate(-50%, -50%)",
        }}
        className="pointer-events-none fixed z-30 w-[340px] h-[340px] rounded-full opacity-35 dark:opacity-25 blur-3xl bg-radial from-emerald-400/25 via-sky-400/10 to-transparent"
      />

      {/* Precision spring-tracked pointer ring */}
      <motion.div
        aria-hidden="true"
        style={{
          left: dotX,
          top: dotY,
          transform: "translate(-50%, -50%)",
        }}
        animate={{
          scale: hoveringInteractive ? 1.8 : 1,
          opacity: hoveringInteractive ? 0.55 : 0.35,
        }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        className="pointer-events-none fixed z-50 w-5 h-5 rounded-full border border-[var(--text-primary)]"
      />
    </>
  );
}
