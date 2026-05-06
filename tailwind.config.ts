import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Press Start 2P"', "monospace"],
      },
      colors: {
        bg: "#0a0612",
        panel: "#15102a",
        panel2: "#1f1740",
        accent: "#ff2bd6",
        accent2: "#00e5ff",
        gold: "#ffd23f",
        common: "#9aa0b4",
        rare: "#3ea6ff",
        epic: "#b15bff",
        legendary: "#ffb020",
      },
      boxShadow: {
        neon: "0 0 0 2px #000, 0 0 24px rgba(255,43,214,.45), 0 0 48px rgba(0,229,255,.25)",
      },
      animation: {
        flicker: "flicker 4s infinite",
        float: "float 3s ease-in-out infinite",
      },
      keyframes: {
        flicker: {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: ".85" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
