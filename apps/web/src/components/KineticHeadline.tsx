"use client";

import React from "react";
import { motion, useMotionValue, useSpring, useTransform, type Variants } from "framer-motion";

interface KineticHeadlineProps {
  words: string[];
  highlightWord?: string;
  subtitle?: string;
  className?: string;
}

export function KineticHeadline({
  words,
  highlightWord,
  subtitle,
  className = "",
}: KineticHeadlineProps) {
  return (
    <div className={`space-y-4 ${className}`}>
      <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.05] text-white">
        {words.map((word, wordIndex) => {
          const isHighlight = highlightWord && word.toLowerCase().includes(highlightWord.toLowerCase());

          return (
            <motion.span
              key={wordIndex}
              className={`inline-block mr-3 sm:mr-4 select-none ${isHighlight
                  ? "text-gradient-shimmer drop-shadow-[0_0_35px_rgba(183,154,255,0.45)]"
                  : "text-white"
                }`}
              initial={{ opacity: 0, y: 35, rotateX: -20 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{
                duration: 0.8,
                delay: wordIndex * 0.12,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{
                scale: 1.04,
                y: -4,
                transition: { type: "spring" as const, stiffness: 400, damping: 17 },
              }}
            >
              {word}
            </motion.span>
          );
        })}
      </h1>

      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-lg sm:text-xl md:text-2xl text-slate-300 font-sans font-normal max-w-2xl leading-relaxed"
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}

export function KineticCharReveal({
  text,
  className = "",
  gradient = false,
}: {
  text: string;
  className?: string;
  gradient?: boolean;
}) {
  const letters = Array.from(text);

  const container: Variants = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
      opacity: 1,
      transition: { staggerChildren: 0.03, delayChildren: 0.05 * i },
    }),
  };

  const child: Variants = {
    hidden: { opacity: 0, y: 20, filter: "blur(4px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        type: "spring" as const,
        damping: 15,
        stiffness: 220,
      },
    },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      className={`inline-flex flex-wrap ${className} ${gradient ? "text-gradient-shimmer" : ""}`}
    >
      {letters.map((char, index) => (
        <motion.span
          key={index}
          variants={child}
          className="inline-block whitespace-pre"
        >
          {char}
        </motion.span>
      ))}
    </motion.div>
  );
}
