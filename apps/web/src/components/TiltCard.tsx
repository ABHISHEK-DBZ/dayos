"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: "violet" | "cyan" | "emerald" | "coral" | "amber";
  intensity?: number;
}

export function TiltCard({
  children,
  className = "",
  glowColor = "violet",
  intensity = 15,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseX = useSpring(x, { stiffness: 300, damping: 25 });
  const mouseY = useSpring(y, { stiffness: 300, damping: 25 });

  const rotateX = useTransform(mouseY, [-0.5, 0.5], [intensity, -intensity]);
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-intensity, intensity]);

  const glowColors = {
    violet: "from-brand-primary/20 via-brand-lavender/10 to-transparent",
    cyan: "from-brand-cyan/20 via-blue-500/10 to-transparent",
    emerald: "from-brand-emerald/20 via-teal-500/10 to-transparent",
    coral: "from-brand-coral/20 via-red-500/10 to-transparent",
    amber: "from-brand-amber/20 via-yellow-500/10 to-transparent",
  };

  const borderGlow = {
    violet: "hover:border-brand-primary/50 hover:shadow-[0_15px_35px_-10px_rgba(137,87,255,0.3)]",
    cyan: "hover:border-brand-cyan/50 hover:shadow-[0_15px_35px_-10px_rgba(81,216,255,0.3)]",
    emerald: "hover:border-brand-emerald/50 hover:shadow-[0_15px_35px_-10px_rgba(66,217,160,0.3)]",
    coral: "hover:border-brand-coral/50 hover:shadow-[0_15px_35px_-10px_rgba(255,128,111,0.3)]",
    amber: "hover:border-brand-amber/50 hover:shadow-[0_15px_35px_-10px_rgba(255,198,109,0.3)]",
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseXPos = e.clientX - rect.left;
    const mouseYPos = e.clientY - rect.top;

    const xPct = mouseXPos / width - 0.5;
    const yPct = mouseYPos / height - 0.5;

    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className={`relative rounded-2xl bg-dayos-card/85 backdrop-blur-xl border border-white/10 transition-[border-color,box-shadow] duration-300 ${borderGlow[glowColor]} ${className}`}
    >
      {/* Specular glare overlay */}
      <div
        className={`pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-tr ${glowColors[glowColor]} opacity-0 hover:opacity-100 transition-opacity duration-500`}
      />
      <div style={{ transform: "translateZ(20px)" }} className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
}

