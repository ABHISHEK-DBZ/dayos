"use client";

import React, { useEffect, useRef } from "react";

interface Node3D {
  x: number;
  y: number;
  z: number;
  radius: number;
  color: string;
  label?: string;
  orbitRadius: number;
  angle: number;
  speed: number;
}

export function ZajnoIntelligenceCanvas({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 900);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 600);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener("resize", handleResize);

    // Mouse coordinates for 3D tilt
    let mouseX = 0;
    let mouseY = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let rotX = 0;
    let rotY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = (e.clientX - rect.left) / width - 0.5;
      mouseY = (e.clientY - rect.top) / height - 0.5;
      targetRotY = mouseX * 0.8;
      targetRotX = -mouseY * 0.8;
    };

    window.addEventListener("mousemove", handleMouseMove);

    // Geodesic 3D Core Polyhedron vertices
    const coreVertices: [number, number, number][] = [];
    const radius = 130;
    const t = (1 + Math.sqrt(5)) / 2;

    // 12 icosahedron vertices
    const icosahedronBase: [number, number, number][] = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
    ];

    icosahedronBase.forEach(([x, y, z]) => {
      const mag = Math.sqrt(x * x + y * y + z * z);
      coreVertices.push([(x / mag) * radius, (y / mag) * radius, (z / mag) * radius]);
    });

    // Edges of the icosahedron
    const edges: [number, number][] = [
      [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
      [1, 5], [5, 11], [11, 10], [10, 7], [7, 1],
      [3, 9], [3, 4], [3, 2], [3, 6], [3, 8],
      [9, 4], [4, 2], [2, 6], [6, 8], [8, 9],
      [4, 5], [5, 9], [9, 1], [1, 8], [8, 7],
      [7, 6], [6, 10], [10, 2], [2, 11], [11, 4]
    ];

    // Surrounding Satellite Data Nodes (Electric Blue)
    const satellites: Node3D[] = [
      { x: 0, y: 0, z: 0, radius: 4.5, color: "#0000EE", label: "SCHEDULE", orbitRadius: 210, angle: 0, speed: 0.007 },
      { x: 0, y: 0, z: 0, radius: 5, color: "#0000EE", label: "FINANCE", orbitRadius: 260, angle: 1.2, speed: -0.005 },
      { x: 0, y: 0, z: 0, radius: 4, color: "#0000EE", label: "COLLEGE", orbitRadius: 180, angle: 2.4, speed: 0.009 },
      { x: 0, y: 0, z: 0, radius: 5.5, color: "#0000EE", label: "SPRINTS", orbitRadius: 280, angle: 3.6, speed: -0.006 },
      { x: 0, y: 0, z: 0, radius: 4.5, color: "#0000EE", label: "KHATA", orbitRadius: 230, angle: 4.8, speed: 0.008 },
    ];

    // Background floating dust particles
    const particles = Array.from({ length: 45 }, () => ({
      x: (Math.random() - 0.5) * 700,
      y: (Math.random() - 0.5) * 500,
      z: (Math.random() - 0.5) * 400,
      size: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.4 + 0.2,
    }));

    let time = 0;

    const render = () => {
      time += 0.01;
      rotX += (targetRotX - rotX) * 0.06;
      rotY += (targetRotY - rotY) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const fov = 450;

      // Projection helper
      const project = (x: number, y: number, z: number) => {
        // Continuous gentle rotation + cursor tilt
        const currentAngle = time * 0.4 + rotY;
        const cosY = Math.cos(currentAngle);
        const sinY = Math.sin(currentAngle);

        const cosX = Math.cos(rotX + Math.sin(time * 0.3) * 0.1);
        const sinX = Math.sin(rotX + Math.sin(time * 0.3) * 0.1);

        // Rotate Y
        let x1 = x * cosY - z * sinY;
        let z1 = z * cosY + x * sinY;

        // Rotate X
        let y1 = y * cosX - z1 * sinX;
        let z2 = z1 * cosX + y * sinX;

        const distance = fov + z2;
        const scale = distance > 0 ? fov / distance : 0;

        return {
          px: cx + x1 * scale,
          py: cy + y1 * scale,
          scale,
          z: z2,
        };
      };

      // Draw subtle ambient particles
      particles.forEach((p) => {
        const proj = project(p.x, p.y, p.z);
        if (proj.scale > 0) {
          ctx.beginPath();
          ctx.arc(proj.px, proj.py, p.size * proj.scale, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(253, 252, 250, ${p.alpha * 0.3})`;
          ctx.fill();
        }
      });

      // Project vertices of the geometric lattice
      const projectedVertices = coreVertices.map(([x, y, z]) => project(x, y, z));

      // Draw Edges (delicate minimal lines)
      ctx.lineWidth = 1;
      edges.forEach(([i1, i2]) => {
        const p1 = projectedVertices[i1];
        const p2 = projectedVertices[i2];
        if (p1.scale > 0 && p2.scale > 0) {
          const depthAlpha = Math.max(0.1, Math.min(0.7, (p1.z + p2.z) / 400 + 0.4));
          ctx.beginPath();
          ctx.moveTo(p1.px, p1.py);
          ctx.lineTo(p2.px, p2.py);
          ctx.strokeStyle = `rgba(253, 252, 250, ${depthAlpha * 0.35})`;
          ctx.stroke();
        }
      });

      // Draw Vertex Points
      projectedVertices.forEach((p) => {
        if (p.scale > 0) {
          ctx.beginPath();
          ctx.arc(p.px, p.py, 2.5 * p.scale, 0, Math.PI * 2);
          ctx.fillStyle = "#FDFCFA";
          ctx.fill();
        }
      });

      // Draw Orbiting Rings
      [210, 260].forEach((r, idx) => {
        ctx.beginPath();
        const steps = 60;
        for (let i = 0; i <= steps; i++) {
          const theta = (i / steps) * Math.PI * 2;
          const tiltZ = Math.sin(theta) * 40 * (idx === 0 ? 1 : -1);
          const pt = project(Math.cos(theta) * r, Math.sin(theta) * r, tiltZ);
          if (i === 0) ctx.moveTo(pt.px, pt.py);
          else ctx.lineTo(pt.px, pt.py);
        }
        ctx.strokeStyle = "rgba(0, 0, 238, 0.22)";
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Update & Draw Satellites (Electric Blue Nodes)
      satellites.forEach((sat) => {
        sat.angle += sat.speed;
        const satX = Math.cos(sat.angle) * sat.orbitRadius;
        const satZ = Math.sin(sat.angle) * sat.orbitRadius;
        const satY = Math.sin(sat.angle * 2) * 40;

        const proj = project(satX, satY, satZ);

        if (proj.scale > 0) {
          // Connect satellite to core center with electric blue trace
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(proj.px, proj.py);
          ctx.strokeStyle = "rgba(0, 0, 238, 0.28)";
          ctx.lineWidth = 1;
          ctx.stroke();

          // Electric Blue Node Glow
          const glowGrad = ctx.createRadialGradient(
            proj.px,
            proj.py,
            1,
            proj.px,
            proj.py,
            sat.radius * 3.5 * proj.scale
          );
          glowGrad.addColorStop(0, "rgba(0, 0, 238, 0.9)");
          glowGrad.addColorStop(0.5, "rgba(0, 0, 238, 0.35)");
          glowGrad.addColorStop(1, "rgba(0, 0, 238, 0)");

          ctx.beginPath();
          ctx.arc(proj.px, proj.py, sat.radius * 3.5 * proj.scale, 0, Math.PI * 2);
          ctx.fillStyle = glowGrad;
          ctx.fill();

          // Core Electric Blue Bead
          ctx.beginPath();
          ctx.arc(proj.px, proj.py, sat.radius * proj.scale, 0, Math.PI * 2);
          ctx.fillStyle = "#0000EE";
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = "#FFFFFF";
          ctx.stroke();

          // Editorial Label
          if (sat.label) {
            ctx.font = `${Math.round(10 * proj.scale)}px 'Space Grotesk', sans-serif`;
            ctx.fillStyle = "rgba(253, 252, 250, 0.85)";
            ctx.letterSpacing = "0.08em";
            ctx.fillText(sat.label, proj.px + 10, proj.py - 6);
          }
        }
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <div className={`relative w-full h-full min-h-[460px] lg:min-h-[580px] ${className}`}>
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

