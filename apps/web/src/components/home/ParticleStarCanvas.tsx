"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface ParticleStarCanvasProps {
  activeIndex: number;
}

const POINT_COUNT = 160;

function getTargetPoint(i: number, mode: number): [number, number, number] {
  const t = (i / POINT_COUNT) * Math.PI * 2;
  const phi = Math.acos(1 - (2 * (i + 0.5)) / POINT_COUNT);
  const theta = Math.PI * (1 + Math.sqrt(5)) * i;

  switch (mode % 6) {
    case 0: {
      // 4-point star orbital cluster
      const r = 0.85 + 0.35 * Math.cos(4 * theta);
      return [
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta) * 0.65,
      ];
    }
    case 1: {
      // Khata 3D ledger grid
      const col = (i % 10) - 4.5;
      const row = Math.floor(i / 10) - 7.5;
      return [col * 0.22, row * 0.14, Math.sin(col * 0.6 + row * 0.4) * 0.28];
    }
    case 2: {
      // Attendance concentric ring
      const ring = i % 2 === 0 ? 0.95 : 0.58;
      return [Math.cos(t * 2) * ring, Math.sin(t * 2) * ring, Math.sin(t * 6) * 0.22];
    }
    case 3: {
      // Sprint double helix
      const strand = i % 2 === 0 ? 1 : -1;
      const y = ((i / POINT_COUNT) - 0.5) * 2.1;
      return [Math.cos(y * 3.4) * 0.68 * strand, y, Math.sin(y * 3.4) * 0.68 * strand];
    }
    case 4: {
      // Dual-device torus
      const u = (i / POINT_COUNT) * Math.PI * 2 * 4;
      const v = (i / POINT_COUNT) * Math.PI * 2;
      const R = 0.78;
      const r = 0.32;
      return [
        (R + r * Math.cos(u)) * Math.cos(v),
        (R + r * Math.cos(u)) * Math.sin(v),
        r * Math.sin(u),
      ];
    }
    default: {
      // Neural sphere
      const r = 0.96;
      return [
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta),
      ];
    }
  }
}

export function ParticleStarCanvas({ activeIndex }: ParticleStarCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef(activeIndex);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    modeRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const current = Array.from({ length: POINT_COUNT }, (_, i) =>
      getTargetPoint(i, modeRef.current)
    );
    let visible = true;
    let raf = 0;
    let angle = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
    window.addEventListener("resize", resize);

    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!visible) return;

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w === 0 || h === 0) return;

      ctx.clearRect(0, 0, w, h);

      if (!shouldReduceMotion) {
        angle += 0.0055;
      }

      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const scale = Math.min(w, h) * 0.34;
      const cx = w / 2;
      const cy = h / 2;

      for (let i = 0; i < POINT_COUNT; i++) {
        const target = getTargetPoint(i, modeRef.current);
        current[i][0] += (target[0] - current[i][0]) * 0.075;
        current[i][1] += (target[1] - current[i][1]) * 0.075;
        current[i][2] += (target[2] - current[i][2]) * 0.075;

        const x = current[i][0] * cosA - current[i][2] * sinA;
        const z = current[i][0] * sinA + current[i][2] * cosA;
        const y = current[i][1];

        const depth = 1 / (1.9 - z * 0.55);
        const px = cx + x * scale * depth;
        const py = cy + y * scale * depth;
        const radius = Math.max(1, 2.2 * depth);
        const alpha = Math.min(0.95, Math.max(0.2, 0.35 + depth * 0.45));

        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle =
          i % 5 === 0
            ? `rgba(217, 254, 206, ${alpha})`
            : `rgba(245, 245, 242, ${alpha * 0.72})`;
        ctx.fill();
      }
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [shouldReduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="w-full h-full block"
    />
  );
}
