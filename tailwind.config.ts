import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0a",
        fg: "#f5f1e8",
        accent: "#ffe600",
        muted: "#7a7a7a",
        line: "#1f1f1f",
        danger: "#ff3b30",
        sold: "#ff3b30",
      },
      fontFamily: {
        display: ["var(--font-display)", "Bebas Neue", "Impact", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "ui-monospace", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.04em",
        widest2: "0.18em",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        soldIn: {
          "0%": { transform: "rotate(-12deg) scale(0.4)", opacity: "0" },
          "60%": { transform: "rotate(-12deg) scale(1.15)", opacity: "1" },
          "100%": { transform: "rotate(-12deg) scale(1)", opacity: "1" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.85" },
        },
      },
      animation: {
        marquee: "marquee 30s linear infinite",
        "marquee-fast": "marquee 18s linear infinite",
        soldIn: "soldIn 380ms cubic-bezier(0.2, 1.4, 0.4, 1) both",
        flicker: "flicker 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
