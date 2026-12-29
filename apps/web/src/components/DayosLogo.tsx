import React from "react";

interface DayosLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  textSize?: string;
}

export function DayosLogo({
  className = "",
  size = 32,
  showText = false,
  textSize = "text-lg",
}: DayosLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform hover:scale-105"
      >
        <defs>
          <linearGradient id="logo-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E202C" />
            <stop offset="100%" stopColor="#0E0F14" />
          </linearGradient>
          <linearGradient id="logo-ring" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <linearGradient id="logo-core" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <filter id="logo-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Rounded Container */}
        <rect width="100" height="100" rx="26" fill="url(#logo-bg)" />
        <rect
          x="1"
          y="1"
          width="98"
          height="98"
          rx="25"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1.5"
        />

        {/* Outer Orbital Ring */}
        <circle
          cx="50"
          cy="50"
          r="32"
          stroke="url(#logo-ring)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="140 30"
          filter="url(#logo-glow)"
        />

        {/* Interlocking Orbitals */}
        <ellipse
          cx="50"
          cy="50"
          rx="26"
          ry="14"
          transform="rotate(-30 50 50)"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <ellipse
          cx="50"
          cy="50"
          rx="26"
          ry="14"
          transform="rotate(30 50 50)"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="2"
          strokeDasharray="6 4"
        />

        {/* Diamond Core */}
        <polygon
          points="50,33 63,50 50,67 37,50"
          fill="url(#logo-core)"
          filter="url(#logo-glow)"
        />
        <polygon
          points="50,37 59,50 50,63 41,50"
          fill="#FFFFFF"
          fillOpacity="0.9"
        />
        <circle cx="50" cy="50" r="3" fill="#FFFFFF" />
      </svg>

      {showText && (
        <span className={`font-extrabold tracking-tight ${textSize}`}>
          DAYOS
        </span>
      )}
    </div>
  );
}
