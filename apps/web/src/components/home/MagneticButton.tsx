"use client";

import Link from "next/link";
import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

type Props = {
  href: string;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "quiet";
  strength?: number;
};

/**
 * Pointer-following CTA. The button leans toward the cursor with a damped
 * spring, then settles back to rest. Disabled when the user asks for less motion.
 */
export function MagneticButton({
  href,
  children,
  className = "",
  variant = "primary",
  strength = 0.22,
}: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduced = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spring = { stiffness: 260, damping: 18, mass: 0.5 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);

  const handleMove = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((event.clientX - rect.left - rect.width / 2) * strength);
    y.set((event.clientY - rect.top - rect.height / 2) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div style={{ x: sx, y: sy }} className="inline-flex">
      <Link
        ref={ref}
        href={href}
        onMouseMove={handleMove}
        onMouseLeave={reset}
        onBlur={reset}
        className={[
          "inline-flex items-center justify-center gap-2 h-11 px-5 rounded-[6px] text-[14px] font-medium btn-lift",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--signal)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]",
          variant === "primary"
            ? "bg-[var(--ink)] text-[var(--paper)] btn-ink hover:text-white"
            : "border border-[var(--hairline)] bg-[var(--paper-raised)] text-[var(--ink)]",
          className,
        ].join(" ")}
      >
        {children}
      </Link>
    </motion.div>
  );
}
