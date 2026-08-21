import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        navy: {
          900: '#030712',
          800: '#0F172A',
          700: '#1E293B'
        },
        electric: {
          blue: '#3b82f6',
          cyan: '#06b6d4',
          purple: '#8b5cf6'
        }
      },
    },
  },
  plugins: [],
};
export default config;
