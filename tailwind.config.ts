import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--color-background)",
        foreground: "var(--color-foreground)",
        muted: {
          DEFAULT: "var(--color-muted)",
          foreground: "var(--color-muted-foreground)",
        },
        card: {
          DEFAULT: "var(--color-card)",
          foreground: "var(--color-card-foreground)",
        },
        border: "var(--color-border)",
        ring: "var(--color-ring)",
        signboard: {
          DEFAULT: "var(--color-signboard)",
          dark: "var(--color-signboard-dark)",
          foreground: "#FDF9F0",
        },
        saffron: {
          DEFAULT: "var(--color-saffron)",
          light: "#FEF3C7",
          foreground: "#3A2000",
        },
        pricetag: {
          DEFAULT: "var(--color-pricetag)",
          foreground: "#FFFFFF",
        },
        trust: {
          DEFAULT: "var(--color-trust)",
          light: "#E0F2FE",
        },
        chalkboard: {
          DEFAULT: "#1F2D24",
          border: "#6B4F35",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 2px 8px rgba(45, 34, 20, 0.08)",
        shelf: "0 10px 24px rgba(45, 34, 20, 0.14)",
        tag: "0 2px 4px rgba(45, 34, 20, 0.18)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
