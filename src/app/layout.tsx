import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { ToastHost } from "@/components/ui/toast";
export const metadata: Metadata = {
  title: "CM Shri School – Student Skills Portal",
  description: "Manage students and skills across extracurricular and technical domains.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/logo.jpg" },
};
// Auth/DB-driven app: render at request time (no build-time prerender without env).
export const dynamic = "force-dynamic";
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `(function(){try{if(localStorage.getItem('theme')==='dark'){document.documentElement.classList.add('dark')}}catch(e){}})()` }} /></head>
      <body><AuthProvider>{children}<ToastHost /></AuthProvider></body>
    </html>
  );
}
