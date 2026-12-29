export const tokens = {
  colors: {
    background: {
      default: "#0B0C10",
      surface: "#12131A",
      card: "#161722",
      cardHover: "#1C1E2D",
      sidebar: "#0E0F16",
      input: "#1A1B28",
    },
    border: {
      subtle: "rgba(255, 255, 255, 0.08)",
      default: "#232536",
      focus: "#8B5CF6",
    },
    brand: {
      primary: "#7C3AED",
      primaryHover: "#6D28D9",
      accent: "#8B5CF6",
      gradient: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)",
      glow: "rgba(124, 58, 237, 0.25)",
    },
    status: {
      success: "#10B981",
      successGlow: "rgba(16, 185, 129, 0.2)",
      warning: "#F59E0B",
      danger: "#EF4444",
      info: "#38BDF8",
    },
    text: {
      primary: "#F8FAFC",
      secondary: "#94A3B8",
      muted: "#64748B",
      inverse: "#0B0C10",
    },
  },
  typography: {
    fontFamily: {
      sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      mono: "'JetBrains Mono', monospace",
    },
    fontSize: {
      xs: "0.75rem",
      sm: "0.875rem",
      base: "1rem",
      lg: "1.125rem",
      xl: "1.25rem",
      "2xl": "1.5rem",
      "3xl": "1.875rem",
      "4xl": "2.25rem",
    },
  },
  radius: {
    sm: "6px",
    md: "10px",
    lg: "16px",
    xl: "20px",
    full: "9999px",
  },
  shadows: {
    subtle: "0 2px 8px rgba(0, 0, 0, 0.3)",
    card: "0 4px 20px rgba(0, 0, 0, 0.4)",
    glowPurple: "0 0 25px rgba(124, 58, 237, 0.35)",
    glowGreen: "0 0 20px rgba(16, 185, 129, 0.25)",
  },
} as const;

export type DesignTokens = typeof tokens;

