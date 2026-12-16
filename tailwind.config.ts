import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 50:"#eff6ff",100:"#dbeafe",200:"#bfdbfe",300:"#93c5fd",400:"#60a5fa",500:"#3b82f6",600:"#2563eb",700:"#1d4ed8",800:"#1e40af",900:"#1e3a8a",950:"#0a1633" },
        brand: { 50:"#f0f7ff",100:"#e0effe",200:"#b9d7fe",300:"#84b8fc",400:"#4f93f8",500:"#2b6fe8",600:"#1a56d6",700:"#1443b3",800:"#173a8a",900:"#1a326e",950:"#0a1633" }
      },
      fontFamily: { sans: ["Inter","system-ui","sans-serif"], display: ["Sora","Inter","sans-serif"] },
      boxShadow: { soft:"0 8px 30px rgba(10,22,51,0.08)", card:"0 2px 12px rgba(10,22,51,0.06)" }
    }
  },
  plugins: []
};
export default config;
