"use client";
import { useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { animate, stagger } from "animejs";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/lib/auth/AuthContext";
import { SUPABASE_CONFIGURED } from "@/lib/supabase/client";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { SetupNotice } from "./SetupNotice";
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => { if (!loading && !user) router.replace("/login"); }, [loading, user, router]);
  useEffect(() => {
    const main = mainRef.current;
    const page = main?.firstElementChild;
    if (!page || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(page.children).filter((node): node is HTMLElement => node instanceof HTMLElement);
    if (!items.length) return;
    const entrance = animate(items, {
      opacity: [0, 1],
      y: [16, 0],
      duration: 620,
      delay: stagger(75, { start: 70 }),
      ease: "out(3)",
    });
    return () => { entrance.revert(); };
  }, [pathname]);

  if (!SUPABASE_CONFIGURED) return <SetupNotice title="Connect Supabase to go live" />;

  if (loading)
    return (
      <div className="flex min-h-screen">
        <div className="hidden w-64 p-4 lg:block"><Skeleton className="h-full" /></div>
        <div className="flex-1 space-y-4 p-6"><Skeleton className="h-10 w-full" /><Skeleton className="h-64 w-full" /></div>
      </div>
    );

  if (!user) return null;

  return (
    <div className="portal-canvas flex min-h-screen flex-col lg:flex-row">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <AnimatePresence mode="wait" initial={false}>
          <motion.main
            ref={mainRef}
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.26, ease: "easeOut" }}
            className="dashboard-main flex-1 p-4 sm:p-5 lg:p-8"
          >
            {children}
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  );
}
