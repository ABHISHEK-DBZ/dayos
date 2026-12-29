"use client";

import { useRef } from "react";
import { motion, MotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";

interface Segment {
  text: string;
  mint?: boolean;
}

interface WordScrollRevealProps {
  id?: string;
  segments: Segment[];
  attribution?: string;
  heightClass?: string;
}

function Word({
  word,
  mint,
  progress,
  range,
}: {
  word: string;
  mint?: boolean;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className={mint ? "text-[#D9FECE]" : "text-[#F5F5F2]"}
    >
      {word}{" "}
    </motion.span>
  );
}

export function WordScrollReveal({
  id,
  segments,
  attribution,
  heightClass = "h-[210svh]",
}: WordScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const words = segments.flatMap((seg) =>
    seg.text
      .split(" ")
      .filter(Boolean)
      .map((word) => ({ word, mint: seg.mint }))
  );

  return (
    <section
      id={id}
      ref={containerRef}
      className={`relative bg-[#000000] text-[#F5F5F2] ${
        shouldReduceMotion ? "py-24" : heightClass
      }`}
    >
      <div
        className={`${
          shouldReduceMotion
            ? ""
            : "sticky top-0 h-[100svh] flex items-center"
        } max-w-[1360px] mx-auto px-5 sm:px-10`}
      >
        <div className="max-w-[29ch] mx-auto text-center">
          <p className="text-[28px] sm:text-[42px] lg:text-[54px] font-light leading-[1.15] tracking-[-0.03em]">
            {shouldReduceMotion
              ? words.map((item, i) => (
                  <span
                    key={i}
                    className={item.mint ? "text-[#D9FECE]" : "text-[#F5F5F2]"}
                  >
                    {item.word}{" "}
                  </span>
                ))
              : words.map((item, i) => {
                  const start = (i / words.length) * 0.78;
                  const end = Math.min(1, start + 0.14);
                  return (
                    <Word
                      key={i}
                      word={item.word}
                      mint={item.mint}
                      progress={scrollYProgress}
                      range={[start, end]}
                    />
                  );
                })}
          </p>

          {attribution && (
            <p className="mt-8 text-[14px] font-mono-tabular text-white/55">
              {attribution}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
