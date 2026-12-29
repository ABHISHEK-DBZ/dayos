"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Headphones, Home, Volume2 } from "lucide-react";

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  hue: number;
}

export default function NotFound() {
  const prefersReduced = useReducedMotion();
  const [resting, setResting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const bgX = useSpring(mouseX, { stiffness: 60, damping: 24, mass: 0.9 });
  const bgY = useSpring(mouseY, { stiffness: 60, damping: 24, mass: 0.9 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const { innerWidth, innerHeight } = window;
    mouseX.set(((e.clientX / innerWidth) - 0.5) * -14);
    mouseY.set(((e.clientY / innerHeight) - 0.5) * -10);
  };

  // Rising campfire embers canvas animation
  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const embers: Ember[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const spawnEmber = () => {
      const originX = canvas.width * (canvas.width < 768 ? 0.56 : 0.635);
      const originY = canvas.height * 0.68;
      embers.push({
        x: originX + (Math.random() - 0.5) * 34,
        y: originY + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 0.55,
        vy: -(0.55 + Math.random() * (resting ? 1.55 : 1.05)),
        size: 1.2 + Math.random() * (resting ? 2.8 : 2.1),
        alpha: 0.8 + Math.random() * 0.2,
        decay: 0.004 + Math.random() * 0.006,
        hue: 18 + Math.random() * 28,
      });
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const spawnChance = resting ? 0.48 : 0.28;
      if (Math.random() < spawnChance && embers.length < 75) {
        spawnEmber();
      }

      for (let i = embers.length - 1; i >= 0; i -= 1) {
        const em = embers[i];
        em.x += em.vx + Math.sin(em.y * 0.03) * 0.25;
        em.y += em.vy;
        em.alpha -= em.decay;

        if (em.alpha <= 0) {
          embers.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, em.alpha);
        ctx.fillStyle = `hsl(${em.hue}, 96%, 62%)`;
        ctx.shadowColor = `hsl(${em.hue}, 100%, 55%)`;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(em.x, em.y, em.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [prefersReduced, resting]);

  // Play/pause Pentatonic-Waves.mp3 when "Rest by the fire" is toggled
  const toggleRest = () => {
    const audio = audioRef.current;
    if (!audio) {
      setResting((prev) => !prev);
      return;
    }

    if (resting) {
      audio.pause();
      setResting(false);
    } else {
      audio.volume = 0.65;
      audio
        .play()
        .then(() => setResting(true))
        .catch(() => setResting(false));
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, []);

  return (
    <div
      onPointerMove={handlePointerMove}
      className="relative min-h-screen w-full overflow-hidden bg-[#06080e] text-white flex flex-col justify-between select-none"
    >
      {/* Background Campfire Forest Artwork with subtle parallax */}
      <motion.div
        style={{ x: bgX, y: bgY }}
        className="pointer-events-none absolute -inset-4 z-0"
      >
        <img
          src="/images/404-campfire.jpg"
          alt="Traveler resting beside a campfire in a dark forest"
          className="h-full w-full object-cover object-center opacity-90"
        />
        {/* Deep midnight left-side vignette for crisp white text contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, #06080e 0%, rgba(6,8,14,0.92) 34%, rgba(6,8,14,0.45) 60%, rgba(6,8,14,0.18) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 64% 68%, rgba(251,146,60,0.22) 0%, rgba(234,88,12,0.06) 28%, transparent 58%)",
            opacity: resting ? 1 : 0.65,
            transition: "opacity 600ms ease",
          }}
        />
      </motion.div>

      {/* Subtle Campfire Glow Flicker */}
      {!prefersReduced && (
        <motion.div
          animate={{
            opacity: resting ? [0.22, 0.38, 0.26, 0.42, 0.22] : [0.12, 0.22, 0.15, 0.24, 0.12],
            scale: [1, 1.06, 0.98, 1.04, 1],
          }}
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute left-[56%] top-[52%] h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/25 blur-3xl z-0"
        />
      )}

      {/* Animated Rising Embers */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 z-10"
        aria-hidden="true"
      />

      {/* Background Ambient Music */}
      <audio
        ref={audioRef}
        src="/audio/Pentatonic-Waves.mp3"
        loop
        preload="metadata"
      />

      {/* Minimalist Top Navigation */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-6 sm:px-10 pt-7">
        <Link
          href="/"
          className="text-sm font-semibold tracking-tight text-white/95 hover:text-white transition-colors"
        >
          dayos
        </Link>

        <nav className="hidden sm:flex items-center gap-8 text-xs font-medium text-white/65">
          <Link href="/dashboard" className="hover:text-white transition-colors">
            Dashboard
          </Link>
          <Link href="/dashboard/finance" className="hover:text-white transition-colors">
            Finance
          </Link>
          <Link href="/dashboard/settings" className="hover:text-white transition-colors">
            Settings
          </Link>
        </nav>

        <Link
          href="/"
          className="rounded-full bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md transition-colors"
        >
          Home
        </Link>
      </header>

      {/* Main Left-Aligned Hero Content */}
      <main className="relative z-20 mx-auto flex w-full max-w-6xl flex-1 items-center px-6 sm:px-10 py-16">
        <div className="relative max-w-lg">
          {/* Giant Faint 404 Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none font-black tracking-tighter text-[128px] sm:text-[176px] leading-none text-white/[0.04] -mb-20 sm:-mb-24 -ml-2"
          >
            404
          </div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60">
              LOST ON THE PATH
            </p>

            <h1 className="mt-3 text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-white">
              You seem to be lost, traveler
            </h1>

            <p className="mt-4 max-w-md text-sm sm:text-[15px] leading-relaxed text-white/65">
              But every journey needs a moment of rest. Take a breath, enjoy the fire, and
              we&apos;ll get you back on track.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={toggleRest}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                  resting
                    ? "bg-amber-400 text-[#06080e] shadow-[0_0_24px_rgba(251,191,36,0.45)]"
                    : "bg-white text-[#06080e] hover:bg-slate-100 shadow-lg"
                }`}
              >
                {resting ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <Headphones className="h-4 w-4" />
                )}
                <span>{resting ? "Resting by the fire" : "Rest by the fire"}</span>
              </button>

              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.04] hover:bg-white/[0.1] px-5 py-2.5 text-xs sm:text-sm font-medium text-white backdrop-blur-md transition-all duration-200 active:scale-[0.98]"
              >
                <Home className="h-4 w-4 text-white/80" />
                <span>Back to the main path</span>
              </Link>
            </div>

            {resting && (
              <p className="mt-4 text-[11px] font-medium text-amber-300/80 tracking-wide">
                Now playing: Pentatonic Waves
              </p>
            )}
          </motion.div>
        </div>
      </main>

      {/* Subtle Bottom Spacer */}
      <footer className="relative z-20 mx-auto w-full max-w-6xl px-6 sm:px-10 pb-6 text-[11px] text-white/35">
        DAYOS • Error 404 — Route not found
      </footer>
    </div>
  );
}
