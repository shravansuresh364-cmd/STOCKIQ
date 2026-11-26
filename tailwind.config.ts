import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#07080a",
          900: "#0c0e11",
          850: "#111418",
          800: "#161a1f",
          700: "#1f242b",
          600: "#2a313a",
          500: "#3a434e",
          400: "#6b7685",
          300: "#98a2b0",
          200: "#c5ccd6",
          100: "#e8ecf1",
        },
        gain: { DEFAULT: "#22c55e", soft: "#16a34a", glow: "#4ade80" },
        loss: { DEFAULT: "#ef4444", soft: "#dc2626" },
        warn: { DEFAULT: "#f59e0b" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: { fadeUp: "fadeUp .35s ease-out both" },
    },
  },
  plugins: [],
};
export default config;
