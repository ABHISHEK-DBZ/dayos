"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useTheme } from "@/components/ThemeProvider";

export function ScrollRuler() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { theme } = useTheme();
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = 24;
      const h = 360;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / docHeight));
      setPct(Math.round(progress * 100));
      const activeY = progress * (h - 24) + 12;

      const isDark = theme === "dark";
      const count = 42;
      for (let i = 0; i < count; i++) {
        const y = (i / (count - 1)) * (h - 24) + 12;
        const dist = Math.abs(y - activeY);
        const influence = Math.max(0, 1 - dist / 46);
        const len = 5 + influence * 14;

        if (isDark) {
          ctx.strokeStyle =
            influence > 0.45
              ? `rgba(245, 245, 247, ${0.4 + influence * 0.6})`
              : "rgba(161, 161, 166, 0.35)";
        } else {
          ctx.strokeStyle =
            influence > 0.45
              ? `rgba(29, 29, 31, ${0.4 + influence * 0.6})`
              : "rgba(110, 110, 115, 0.4)";
        }
        ctx.lineWidth = influence > 0.65 ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(w, y);
        ctx.lineTo(w - len, y);
        ctx.stroke();
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [shouldReduceMotion, theme]);

  if (shouldReduceMotion) return null;

  return (
    <aside
      aria-hidden="true"
      className="hidden xl:flex fixed right-3 top-1/2 -translate-y-1/2 z-40 pointer-events-none select-none flex-col items-end gap-2"
    >
      <span className="font-mono-tabular text-[10px] text-[var(--text-muted)] pr-0.5">
        {pct}%
      </span>
      <canvas ref={canvasRef} className="w-[24px] h-[360px] block" />
    </aside>
  );
}
