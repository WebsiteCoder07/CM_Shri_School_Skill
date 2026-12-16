"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Users, Layers, Plus, Search, UserPlus, FolderPlus, History } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Student, ActivityLog } from "@/lib/types";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const { profile } = useAuth();
  const supabase = createClient();
  const [totalStudents, setTotalStudents] = useState<number | null>(null);
  const [totalCategories, setTotalCategories] = useState<number | null>(null);
  const [recent, setRecent] = useState<Student[]>([]);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [schemaMissing, setSchemaMissing] = useState(false);

  useEffect(() => {
    (async () => {
      const [sCount, cCount, recentRes, actRes] = await Promise.all([
        supabase.from("students").select("id", { count: "exact", head: true }),
        supabase.from("skill_categories").select("id", { count: "exact", head: true }),
        supabase.from("students").select("*, category:skill_categories(name)").order("created_at", { ascending: false }).limit(5),
        supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(8),
      ]);
      const missing = [sCount.error, cCount.error, recentRes.error].some(
        (e: any) => e && (e.code === "42P01" || e.code === "PGRST205" || String(e.message).includes("does not exist"))
      );
      setSchemaMissing(missing);
      setTotalStudents(sCount.count ?? 0);
      setTotalCategories(cCount.count ?? 0);
      setRecent((recentRes.data as any) ?? []);
      setActivity((actRes.data as ActivityLog[]) ?? []);
      setLoading(false);
    })();
  }, [supabase]);

  const stats = [
    { label: "Total Students", value: totalStudents, icon: Users, href: "/students" },
    { label: "Skill Categories", value: totalCategories, icon: Layers, href: "/categories" },
  ];

  return (
    <div className="space-y-6">
      {schemaMissing && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-200">
          <strong>Database tables not found.</strong> Set <code>SUPABASE_DB_URL</code> in Netlify (the migration then runs automatically on every deploy), or run <code>supabase/migrations/001_initial_schema.sql</code> once in the Supabase SQL Editor.
        </div>
      )}
      <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-navy-900 p-6 text-white shadow-soft lg:p-8">
        <h1 className="font-display text-2xl font-bold lg:text-3xl">Welcome back, {profile?.full_name ?? "Teacher"}</h1>
        <p className="mt-1 text-brand-100">Manage students and their skills across all categories.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/students"><Button variant="secondary" size="sm"><UserPlus className="h-4 w-4" /> Add Student</Button></Link>
          <Link href="/categories"><Button variant="outline" size="sm" className="bg-white/10 text-white border-white/20 hover:bg-white/20"><FolderPlus className="h-4 w-4" /> New Category</Button></Link>
          <Link href="/activity"><Button variant="ghost" size="sm" className="text-white hover:bg-white/10"><History className="h-4 w-4" /> Activity</Button></Link>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {stats.map(s => (
          <Link key={s.label} href={s.href}>
            <Card className="transition hover:shadow-soft">
              <CardContent className="flex items-center gap-4 pt-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950"><s.icon className="h-6 w-6" /></div>
                <div>
                  <div className="text-sm text-slate-500">{s.label}</div>
                  <div className="font-display text-3xl font-bold">{loading ? "…" : s.value}</div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="pt-5">
            <div className="mb-3 flex items-center justify-between"><h2 className="font-display font-semibold">Recently added students</h2><Link href="/students" className="text-sm text-brand-600 hover:underline">View all</Link></div>
            {loading ? <div className="space-y-2"><Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-12" /></div> :
              recent.length === 0 ? <EmptyState title="No students yet" hint="Add your first student with the quick action above." /> :
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {recent.map(s => (
                  <li key={s.id} className="flex items-center gap-3 py-3">
                    <Avatar name={s.full_name} src={s.photo_url} size="sm" />
                    <div className="min-w-0 flex-1"><div className="truncate font-medium">{s.full_name}</div><div className="text-xs text-slate-500">{s.category?.name ?? ""} • Class {s.class}-{s.section}</div></div>
                    <span className="text-xs text-slate-400">{formatDate(s.created_at)}</span>
                  </li>
                ))}
              </ul>}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="mb-3 flex items-center justify-between"><h2 className="font-display font-semibold">Recent activity</h2><Link href="/activity" className="text-sm text-brand-600 hover:underline">View all</Link></div>
            {loading ? <div className="space-y-2"><Skeleton className="h-12" /><Skeleton className="h-12" /></div> :
              activity.length === 0 ? <EmptyState title="No activity yet" hint="Actions like adding or editing records will appear here." /> :
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {activity.map(a => (
                  <li key={a.id} className="py-3 text-sm"><span className="font-medium capitalize">{a.action}</span> <span className="text-slate-500">{a.entity_type}</span> <span className="text-slate-400">• {a.user_email ?? ""}</span><div className="text-xs text-slate-400">{formatDate(a.created_at)}</div></li>
                ))}
              </ul>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
