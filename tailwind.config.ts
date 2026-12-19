import type { Config } from "tailwindcss";

/* Token bridge: every colour is a space separated R G B triplet from src/styles/tokens.css,
   so opacity modifiers such as bg-accent/10 or border-hairline/20 work on every palette. */
const rgb = (token: string): string => `rgb(var(${token}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        canvas: rgb("--surface-canvas"),
        recessed: rgb("--surface-recessed"),
        card: rgb("--surface-card"),
        float: rgb("--surface-float"),
        modal: rgb("--surface-modal"),
        ink: { DEFAULT: rgb("--text-primary"), soft: rgb("--text-secondary") },
        accent: { DEFAULT: rgb("--accent-primary"), alt: rgb("--accent-secondary"), on: rgb("--on-accent") },
        hairline: rgb("--border-hairline"),
      },
      fontFamily: {
        display: ["var(--font-newsreader)", "var(--font-noto-serif-bengali)", "Georgia", "serif"],
        body: ["var(--font-figtree)", "var(--font-hind-siliguri)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
