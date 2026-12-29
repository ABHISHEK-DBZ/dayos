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

const FAN_CARDS = [
  { title: "College", stat: "88.3%", sub: "Attendance safe", bg: "#1D1D1F", text: "#FFFFFF", rot: -16, offset: -1.5 },
  { title: "Khata", stat: "+₹8,500", sub: "Net receivable", bg: "#FFFFFF", text: "#1D1D1F", rot: -6, offset: -0.5 },
  { title: "Sprint 14", stat: "26 tasks", sub: "Active queue", bg: "#000000", text: "#FFFFFF", rot: 6, offset: 0.5 },
  { title: "Android", stat: "15ms", sub: "Live SQLite sync", bg: "#FFFFFF", text: "#1D1D1F", rot: 16, offset: 1.5 },
];

function FanCard({
  card,
  index,
  spreadProgress,
  hovered,
  shouldReduceMotion,
}: {
  card: (typeof FAN_CARDS)[number];
  index: number;
  spreadProgress: MotionValue<number>;
  hovered: boolean;
  shouldReduceMotion: boolean | null;
}) {
  const transform = useTransform(spreadProgress, (s) => {
    const mult = hovered ? 1.25 : s;
    const x = card.offset * (65 + mult * 115);
    const rot = card.rot * (0.5 + mult * 0.65);
    const y = Math.abs(card.offset) * (hovered ? 12 : 6);
    return `translateX(${x}px) translateY(${y}px) rotate(${rot}deg)`;
  });

  return (
    <motion.div
      style={{
        backgroundColor: card.bg,
        color: card.text,
        zIndex: index + 1,
        transform: shouldReduceMotion
          ? `translateX(${card.offset * 145}px) rotate(${card.rot * 0.7}deg)`
          : transform,
      }}
      whileHover={shouldReduceMotion ? undefined : { scale: 1.06, zIndex: 20 }}
      transition={{ type: "spring", stiffness: 220, damping: 20 }}
      className="absolute w-[154px] sm:w-[196px] aspect-[3/4] rounded-[16px] p-4 sm:p-5 flex flex-col justify-between border border-[#1D1D1F]/15 shadow-[0_24px_48px_-14px_rgba(0,0,0,0.28)] cursor-pointer"
    >
      <span className="text-[12px] font-medium opacity-65">{card.title}</span>
      <div>
        <p className="text-[24px] sm:text-[30px] font-medium font-mono-tabular tracking-[-0.03em] leading-none">
          {card.stat}
        </p>
        <p className="text-[11px] opacity-60 mt-1.5">{card.sub}</p>
      </div>
    </motion.div>
  );
}

export function PremotioShortcut() {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [fanned, setFanned] = useState(false);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const spreadProgress = useSpring(
    useTransform(scrollYProgress, [0.1, 0.55], [0.15, 1]),
    { stiffness: 120, damping: 22 }
  );
  const x = useTransform(scrollYProgress, [0, 1], ["14%", "-22%"]);

  return (
    <section
      ref={ref}
      className="relative bg-[var(--bg-canvas)] text-[var(--text-primary)] py-20 sm:py-32 overflow-hidden border-t border-[var(--border-subtle)] transition-colors duration-200"
    >
      <div
        onMouseEnter={() => setFanned(true)}
        onMouseLeave={() => setFanned(false)}
        className="relative z-10 flex items-center justify-center h-[300px] sm:h-[360px]"
      >
        {FAN_CARDS.map((card, i) => (
          <FanCard
            key={card.title}
            card={card}
            index={i}
            spreadProgress={spreadProgress}
            hovered={fanned}
            shouldReduceMotion={shouldReduceMotion}
          />
        ))}
      </div>

      <div className="pointer-events-none relative z-20 mt-8 overflow-hidden">
        <motion.div
          style={shouldReduceMotion ? undefined : { x }}
          className="whitespace-nowrap text-[var(--text-primary)]"
        >
          <p className="text-[44px] sm:text-[76px] lg:text-[104px] font-medium leading-[0.95] tracking-[-0.04em]">
            Take the shortcut · One local OS · Take the shortcut
          </p>
        </motion.div>
      </div>
    </section>
  );
}
