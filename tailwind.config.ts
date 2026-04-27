import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0a0b0f",
        panel: "#12141b",
        accent: "#7c3aed",
        cyan: "#22d3ee"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(124,58,237,0.4), 0 0 24px rgba(124,58,237,0.25)"
      }
    }
  },
  plugins: []
};

export default config;
