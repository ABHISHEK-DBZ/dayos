"use client";

import React, { useEffect, useRef } from "react";

export function FluidCosmicWave({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 600);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || 600;
    };
    window.addEventListener("resize", handleResize);

    // Mouse coordinates with physics easing
    let mouseX = width / 2;
    let mouseY = height / 2;
    let targetMouseX = width / 2;
    let targetMouseY = height / 2;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetMouseX = e.clientX - rect.left;
      targetMouseY = e.clientY - rect.top;
    };
    window.addEventListener("mousemove", handleMouseMove);

    let time = 0;

    const render = () => {
      time += 0.015;

      // Smooth mouse follow
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      ctx.clearRect(0, 0, width, height);

      // We render 3 overlapping glowing bezier ribbons
      const ribbons = [
        {
          color: "rgba(137, 87, 255, 0.35)", // Electric violet
          width: 90,
          speed: 1.0,
          freq: 0.003,
          amp: 65,
          yOffset: 0.65,
        },
        {
          color: "rgba(183, 154, 255, 0.28)", // Neon lavender
          width: 60,
          speed: 1.3,
          freq: 0.004,
          amp: 45,
          yOffset: 0.62,
        },
        {
          color: "rgba(81, 216, 255, 0.22)", // Cyan
          width: 35,
          speed: 0.8,
          freq: 0.0025,
          amp: 55,
          yOffset: 0.68,
        },
      ];

      ctx.save();
      ctx.globalCompositeOperation = "screen";

      ribbons.forEach((ribbon) => {
        ctx.beginPath();
        const baseCy = height * ribbon.yOffset;

        // Mouse influence factor
        const mouseFactor = ((mouseY - baseCy) / height) * 40;

        for (let x = 0; x <= width; x += 15) {
          const distToMouse = Math.abs(x - mouseX);
          const mouseRipple = Math.exp(-Math.pow(distToMouse / 220, 2)) * mouseFactor;

          const y =
            baseCy +
            Math.sin(x * ribbon.freq + time * ribbon.speed) * ribbon.amp +
            Math.cos(x * 0.0015 - time * 0.6) * 25 +
            mouseRipple;

          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.strokeStyle = ribbon.color;
        ctx.lineWidth = ribbon.width;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.shadowBlur = 40;
        ctx.shadowColor = ribbon.color;
        ctx.stroke();
      });

      // Add a luminous focal core
      const gradient = ctx.createRadialGradient(
        mouseX,
        height * 0.6,
        10,
        mouseX,
        height * 0.6,
        380
      );
      gradient.addColorStop(0, "rgba(137, 87, 255, 0.18)");
      gradient.addColorStop(0.5, "rgba(81, 216, 255, 0.06)");
      gradient.addColorStop(1, "transparent");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 pointer-events-none z-0 ${className}`}
    />
  );
}

