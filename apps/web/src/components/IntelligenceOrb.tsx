"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Mail,
  FolderGit2,
  Wallet,
  Video,
  Users,
  Bot,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

interface NodeData {
  id: string;
  label: string;
  icon: any;
  angle: number;
  radius: number;
  color: string;
  detail: string;
}

export default function IntelligenceOrb({ state = "IDLE" }: { state?: "IDLE" | "PROCESSING" | "RESPONDING" }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const nodes: NodeData[] = [
    { id: "cal", label: "Smart Calendar", icon: Calendar, angle: 0, radius: 190, color: "#51D8FF", detail: "9:00 AM • DBMS Lecture" },
    { id: "email", label: "Unified Inbox", icon: Mail, angle: 52, radius: 210, color: "#8957FF", detail: "12 Unread • 1 Urgent" },
    { id: "proj", label: "Sprint Backlog", icon: FolderGit2, angle: 104, radius: 180, color: "#B79AFF", detail: "Lexacore Sprint 4" },
    { id: "fin", label: "Finance & Khata", icon: Wallet, angle: 156, radius: 220, color: "#42D9A0", detail: "₹18,420 • In Budget" },
    { id: "meet", label: "Meeting Intel", icon: Video, angle: 208, radius: 190, color: "#51D8FF", detail: "Summary & Action Items" },
    { id: "crm", label: "Personal CRM", icon: Users, angle: 260, radius: 210, color: "#FFC66D", detail: "Follow up with Vikram" },
    { id: "agent", label: "10 AI Agents", icon: Bot, angle: 312, radius: 185, color: "#FF806F", detail: "All Systems Active" },
  ];

  // Mouse Parallax
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / 25;
    const y = (e.clientY - rect.top - rect.height / 2) / 25;
    setMousePos({ x, y });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let t = 0;

    // Particle Swarm
    const particles = Array.from({ length: 65 }, () => ({
      x: (Math.random() - 0.5) * 360,
      y: (Math.random() - 0.5) * 360,
      z: Math.random() * 200,
      speed: 0.4 + Math.random() * 0.8,
      size: 1 + Math.random() * 2.2,
      hue: Math.random() > 0.5 ? 265 : 190, // Violet or Cyan
    }));

    const render = () => {
      t += 0.015;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Draw Volumetric Center Glow
      const pulse = Math.sin(t * 2) * 8;
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 130 + pulse);
      grad.addColorStop(0, "rgba(137, 87, 255, 0.45)");
      grad.addColorStop(0.35, "rgba(81, 216, 255, 0.2)");
      grad.addColorStop(0.7, "rgba(137, 87, 255, 0.05)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 140 + pulse, 0, Math.PI * 2);
      ctx.fill();

      // Gyroscopic Ring 1 (Electric Violet)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.5);
      ctx.scale(1, 0.42);
      ctx.strokeStyle = "rgba(137, 87, 255, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 110, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Gyroscopic Ring 2 (Cyan counter-rotation)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 0.4);
      ctx.scale(0.48, 1);
      ctx.strokeStyle = "rgba(81, 216, 255, 0.3)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 125, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Orbital Orbit Path
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 195, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Floating Swarm Particles
      particles.forEach((p) => {
        p.z -= p.speed;
        if (p.z <= 0) p.z = 200;

        const fov = 250 / (250 + p.z);
        const rotX = p.x * Math.cos(t * 0.3) - p.y * Math.sin(t * 0.3);
        const rotY = p.x * Math.sin(t * 0.3) + p.y * Math.cos(t * 0.3);

        const screenX = cx + rotX * fov;
        const screenY = cy + rotY * fov;
        const alpha = Math.min(1, (200 - p.z) / 100) * 0.7;

        ctx.fillStyle = `hsla(${p.hue}, 90%, 65%, ${alpha})`;
        ctx.beginPath();
        ctx.arc(screenX, screenY, p.size * fov, 0, Math.PI * 2);
        ctx.fill();
      });

      // Core Solid Sphere
      const coreGrad = ctx.createRadialGradient(cx - 15, cy - 15, 5, cx, cy, 45);
      coreGrad.addColorStop(0, "#FFFFFF");
      coreGrad.addColorStop(0.2, "#B79AFF");
      coreGrad.addColorStop(0.65, "#8957FF");
      coreGrad.addColorStop(1, "#11152B");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.fill();

      // Subtle Core Ring Highlight
      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.stroke();

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [state]);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
      className="relative w-full max-w-[540px] h-[540px] mx-auto flex items-center justify-center select-none"
      style={{
        transform: `perspective(1000px) rotateX(${-mousePos.y * 0.6}deg) rotateY(${mousePos.x * 0.6}deg)`,
        transition: "transform 0.15s ease-out",
      }}
    >
      {/* 2D/3D Hybrid Canvas Core */}
      <canvas
        ref={canvasRef}
        width={540}
        height={540}
        className="absolute inset-0 pointer-events-none"
      />

      {/* Orbiting Satellite Node Badges */}
      {nodes.map((node, i) => {
        const Icon = node.icon;
        // Static layout spacing with gentle rotational CSS animation
        const rad = (node.angle * Math.PI) / 180;
        const x = Math.cos(rad) * node.radius;
        const y = Math.sin(rad) * (node.radius * 0.78); // Elliptical 3D tilt

        const isHovered = activeNode === node.id;

        return (
          <motion.div
            key={node.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 * i, duration: 0.5 }}
            style={{
              position: "absolute",
              transform: `translate(${x}px, ${y}px)`,
            }}
            className="z-20 cursor-pointer group"
            onMouseEnter={() => setActiveNode(node.id)}
            onMouseLeave={() => setActiveNode(null)}
          >
            <div
              className={`flex items-center gap-2.5 px-3 py-1.5 rounded-full border transition-all duration-300 backdrop-blur-md shadow-lg ${
                isHovered
                  ? "bg-dayos-card/95 border-white text-white scale-110 shadow-2xl"
                  : "bg-dayos-navy/70 border-white/10 text-slate-300 hover:border-white/30"
              }`}
              style={{
                borderColor: isHovered ? node.color : undefined,
                boxShadow: isHovered ? `0 0 20px ${node.color}55` : undefined,
              }}
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center transition-colors"
                style={{ backgroundColor: `${node.color}20`, color: node.color }}
              >
                <Icon className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-semibold tracking-tight">{node.label}</span>
            </div>

            {/* Hover Tooltip Peek */}
            {isHovered && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 rounded-xl bg-dayos-surface/95 border border-white/15 text-[11px] text-white whitespace-nowrap z-30 shadow-2xl backdrop-blur-md"
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: node.color }} />
                  {node.detail}
                </div>
              </motion.div>
            )}
          </motion.div>
        );
      })}

      {/* Central Interactive Status Pill */}
      <div className="absolute z-20 pointer-events-none text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dayos-midnight/80 border border-dayos-violet/50 backdrop-blur-md shadow-glowViolet">
          <Sparkles className="w-3 h-3 text-dayos-lavender animate-spin" style={{ animationDuration: "6s" }} />
          <span className="text-[11px] font-bold text-white tracking-wider uppercase">DAYOS Core</span>
        </div>
      </div>
    </div>
  );
}

