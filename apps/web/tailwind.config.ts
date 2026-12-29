import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Plus Jakarta Sans'", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        heading: ["'Plus Jakarta Sans'", "-apple-system", "sans-serif"],
        sans: ["'Plus Jakarta Sans'", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        charcoal: {
          50: "#F6F7F9",
          100: "#EBECEF",
          200: "#D3D5DC",
          300: "#B4B8C5",
          400: "#8B90A2",
          500: "#63687D",
          600: "#444758",
          700: "#2B2D38",
          800: "#1E2028",
          850: "#181A22",
          900: "#121318",
          950: "#0B0C10",
        },
        pastel: {
          mint: {
            bg: "#E8F8EE",
            border: "#C4F0D3",
            badge: "#DCFCE7",
            text: "#15803D",
            hover: "#DEF4E6",
          },
          lavender: {
            bg: "#F4ECFB",
            border: "#E7D6F8",
            badge: "#EDE9FE",
            text: "#7E22CE",
            hover: "#EDE2F8",
          },
          blue: {
            bg: "#EBF5FE",
            border: "#CEE7FE",
            badge: "#E0F2FE",
            text: "#0369A1",
            hover: "#E0EFFE",
          },
          peach: {
            bg: "#FFF0EB",
            border: "#FDD9CE",
            badge: "#FFE4D6",
            text: "#C2410C",
            hover: "#FEE7DE",
          },
          yellow: {
            bg: "#FEF9E7",
            border: "#FDECB5",
            badge: "#FEF08A",
            text: "#854D0E",
            hover: "#FEF5D6",
          },
        },
        dayos: {
          canvas: "var(--bg-canvas)",
          surface: "var(--bg-surface)",
          subtle: "var(--bg-subtle)",
          border: "var(--border-subtle)",
          charcoal: "#16181F",
          charcoalNav: "#121318",
          muted: "#6B7280",
        },
      },
      boxShadow: {
        soft: "0 2px 10px -2px rgba(16, 24, 40, 0.04), 0 1px 3px -1px rgba(16, 24, 40, 0.02)",
        subtle: "0 8px 30px -4px rgba(16, 24, 40, 0.05), 0 2px 6px -1px rgba(16, 24, 40, 0.02)",
        elevated: "0 18px 45px -8px rgba(16, 24, 40, 0.08), 0 6px 16px -3px rgba(16, 24, 40, 0.04)",
        floating: "0 20px 48px -10px rgba(0, 0, 0, 0.16)",
        card: "0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 4px 14px 0 rgba(0, 0, 0, 0.03)",
        cardHover: "0 10px 25px -3px rgba(0, 0, 0, 0.07), 0 4px 8px -2px rgba(0, 0, 0, 0.03)",
      },
      borderRadius: {
        "3xl": "24px",
        "4xl": "32px",
      },
      animation: {
        "fade-in": "fadeIn 0.25s ease-out",
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
