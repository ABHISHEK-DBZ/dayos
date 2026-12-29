"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

export function FluidDashboardLayer() {
  const shouldReduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);

  const mouseX = useMotionValue(-500);
  const mouseY = useMotionValue(-500);

  const fluidX = useSpring(mouseX, { stiffness: 75, damping: 18, mass: 0.9 });
  const fluidY = useSpring(mouseY, { stiffness: 75, damping: 18, mass: 0.9 });

  useEffect(() => {
    if (shouldReduceMotion) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return;
    setEnabled(true);

    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [shouldReduceMotion, mouseX, mouseY]);

  if (!enabled || shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        left: fluidX,
        top: fluidY,
        transform: "translate(-50%, -50%)",
      }}
      className="pointer-events-none fixed z-10 w-[380px] h-[380px] rounded-full opacity-30 dark:opacity-20 blur-3xl bg-[radial-gradient(circle,rgba(56,189,248,0.28)_0%,rgba(16,185,129,0.16)_45%,transparent_72%)]"
    />
  );
}
