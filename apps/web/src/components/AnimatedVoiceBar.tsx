"use client";

import React from "react";
import { motion } from "framer-motion";

export function AnimatedVoiceBar({
  isListening = true,
  barCount = 7,
  className = "",
}: {
  isListening?: boolean;
  barCount?: number;
  className?: string;
}) {
  const bars = Array.from({ length: barCount });

  return (
    <div className={`flex items-center gap-[3px] h-6 px-1 ${className}`}>
      {bars.map((_, i) => {
        // Staggered peak heights
        const minHeight = 4;
        const maxHeight = [14, 22, 18, 26, 20, 16, 10][i % 7];
        const duration = 0.4 + (i % 3) * 0.15;

        return (
          <motion.span
            key={i}
            className="w-[3px] rounded-full bg-gradient-to-t from-brand-primary via-brand-lavender to-brand-cyan"
            animate={
              isListening
                ? {
                    height: [minHeight, maxHeight, minHeight],
                    opacity: [0.6, 1, 0.6],
                  }
                : { height: minHeight, opacity: 0.3 }
            }
            transition={{
              duration: duration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.08,
            }}
          />
        );
      })}
    </div>
  );
}

