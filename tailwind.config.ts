import type { Config } from "tailwindcss";

// Palette extracted from the official CM Shri School logo:
// navy blue (ring/text/book), lotus gold, flame red, white base.
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Logo navy — primary UI colour (buttons, links, active nav)
        brand: {
          50: "#f2f6fa", 100: "#e1ebf4", 200: "#c5d6e9", 300: "#9db8d4",
          400: "#6f94bb", 500: "#4d78a4", 600: "#2f5478", 700: "#274a6c",
          800: "#213f5c", 900: "#1f3d59", 950: "#132739",
        },
        // Deep navy — gradients, secondary surfaces
        navy: {
          50: "#f0f5fa", 100: "#dde7f1", 200: "#bfd1e4", 300: "#97b3cf",
          400: "#6a8fb5", 500: "#4a719c", 600: "#385a83", 700: "#2e4a6d",
          800: "#263e5a", 900: "#1b2f42", 950: "#101c2a",
        },
        // Logo flame red — destructive actions & accents
        flame: {
          50: "#fef4f1", 100: "#fee5de", 200: "#fecdc1", 300: "#fdab97",
          400: "#fa7e5f", 500: "#f05a33", 600: "#d93f1a", 700: "#b73315",
          800: "#962d16", 900: "#7c2917", 950: "#43120a",
        },
        // Logo lotus gold — highlights & hero accents
        gold: {
          50: "#fffaf0", 100: "#fff2d4", 200: "#ffe4a5", 300: "#ffd066",
          400: "#ffbe33", 500: "#efaf11", 600: "#d1930a", 700: "#a8730b",
          800: "#8a5d10", 900: "#744d12", 950: "#432a06",
        },
      },
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"], display: ["Sora", "Inter", "sans-serif"] },
      boxShadow: { soft: "0 8px 30px rgba(16,28,42,0.08)", card: "0 2px 12px rgba(16,28,42,0.06)" },
    },
  },
  plugins: [],
};
export default config;
