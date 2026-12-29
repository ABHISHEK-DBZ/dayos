"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "glass" | "glow";
  href?: string;
}

export function MagneticButton({
  children,
  className = "",
  onClick,
  variant = "primary",
  href,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // High-fidelity spring physics
  const springConfig = { damping: 15, stiffness: 220, mass: 0.1 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    // Magnetic pull range: 35% of offset
    const pullX = (e.clientX - centerX) * 0.35;
    const pullY = (e.clientY - centerY) * 0.35;
    x.set(pullX);
    y.set(pullY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const variantStyles = {
    primary:
      "bg-gradient-to-r from-brand-primary via-purple-600 to-brand-cyan text-white shadow-[0_0_25px_rgba(137,87,255,0.4)] hover:shadow-[0_0_40px_rgba(137,87,255,0.7)] border border-white/20",
    secondary:
      "bg-dayos-card text-white hover:bg-dayos-cardHover border border-white/10 hover:border-brand-primary/40",
    glass:
      "bg-white/5 hover:bg-white/10 text-white border border-white/10 backdrop-blur-md hover:border-white/25",
    glow:
      "bg-brand-primary/10 text-brand-lavender border border-brand-primary/40 hover:bg-brand-primary/20 hover:border-brand-primary shadow-[0_0_20px_rgba(137,87,255,0.25)]",
  };

  const content = (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center font-heading font-medium tracking-tight px-6 py-3 rounded-full cursor-pointer transition-colors duration-200 ${variantStyles[variant]} ${className}`}
    >
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </motion.div>
  );

  if (href) {
    return (
      <a href={href} className="inline-block no-underline">
        {content}
      </a>
    );
  }

  return content;
}

