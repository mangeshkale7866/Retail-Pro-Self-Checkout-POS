import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#07111f",
        foreground: "#f8fafc",
        card: "#0f172a",
        border: "#1e293b",
        muted: "#94a3b8",
        primary: "#38bdf8",
        success: "#22c55e",
        warning: "#f59e0b",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(56, 189, 248, 0.25), 0 18px 60px rgba(15, 23, 42, 0.55)",
      },
    },
  },
  plugins: [],
} satisfies Config;
