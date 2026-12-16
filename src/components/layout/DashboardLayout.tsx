"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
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
  useEffect(() => { if (!loading && !user) router.replace("/login"); }, [loading, user, router]);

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
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <AnimatePresence mode="wait" initial={false}>
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="flex-1 p-4 lg:p-6"
          >
            {children}
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  );
}
