"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { StudentRatingStars } from "@/components/students/StudentRatingStars";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Logo } from "@/components/layout/Logo";
import { Users, Layers, ArrowUpRight, UserPlus, FolderPlus, History, Sparkles, ShieldCheck } from "lucide-react";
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
        (error: any) => error && (error.code === "42P01" || error.code === "PGRST205" || String(error.message).includes("does not exist"))
      );
      setSchemaMissing(missing);
      setTotalStudents(sCount.count ?? 0);
      setTotalCategories(cCount.count ?? 0);
      setRecent((recentRes.data as Student[]) ?? []);
      setActivity((actRes.data as ActivityLog[]) ?? []);
      setLoading(false);
    })();
  }, [supabase]);

  const stats = [
    { label: "Total students", value: totalStudents, note: "Across the school directory", icon: Users, href: "/students", accent: "gold" },
    { label: "Skill categories", value: totalCategories, note: "Areas for students to explore", icon: Layers, href: "/categories", accent: "red" },
  ];

  return (
    <div className="dashboard-page space-y-7">
      {schemaMissing && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-200">
          <strong>Database tables not found.</strong> Set <code>SUPABASE_DB_URL</code> in Netlify (migrations then run automatically on deploy), or apply all files in <code>supabase/migrations/</code> in filename order in the Supabase SQL Editor.
        </div>
      )}

      <section className="dashboard-hero">
        <div aria-hidden="true" className="dashboard-hero-grid" />
        <div aria-hidden="true" className="dashboard-hero-glow dashboard-hero-glow--gold" />
        <div aria-hidden="true" className="dashboard-hero-glow dashboard-hero-glow--red" />
        <div className="dashboard-hero-copy">
          <div className="dashboard-hero-eyebrow"><span /><span>CM SHRI SCHOOL · STUDENT SKILLS PORTAL</span></div>
          <h1>Every strength<br />has a <span>story.</span></h1>
          <p>Welcome back, {profile?.full_name ?? "School staff"}. Discover the skills, milestones and possibility in every student.</p>
          <div className="dashboard-hero-actions">
            <Link href="/students"><Button size="md" className="dashboard-hero-primary"><UserPlus /> Explore students <ArrowUpRight /></Button></Link>
            <Link href="/categories"><Button variant="outline" size="md" className="dashboard-hero-secondary"><FolderPlus /> Skill categories</Button></Link>
          </div>
        </div>
        <div className="dashboard-hero-art" aria-hidden="true">
          <div className="dashboard-art-orbit dashboard-art-orbit--one"><span /></div>
          <div className="dashboard-art-orbit dashboard-art-orbit--two"><span /></div>
          <motion.div className="dashboard-school-card" whileHover={{ y: -5, rotate: -1 }} transition={{ type: "spring", stiffness: 240, damping: 18 }}>
            <div className="dashboard-school-card-top"><span>OUR SCHOOL</span><Sparkles /></div>
            <div className="dashboard-school-emblem"><Logo compact /></div>
            <div className="dashboard-school-card-title">A place to<br /><span>find your spark.</span></div>
            <div className="dashboard-school-card-rule" />
            <div className="dashboard-school-card-bottom"><span><ShieldCheck /> {profile?.role === "admin" ? "ADMIN ACCESS" : "STAFF ACCESS"}</span><span>CM SHRI</span></div>
          </motion.div>
          <div className="dashboard-art-coordinate dashboard-art-coordinate--top">STUDENT SKILLS / SCHOOL PORTAL</div>
          <div className="dashboard-art-coordinate dashboard-art-coordinate--bottom">KNOWLEDGE / PROGRESS / POSSIBILITY</div>
        </div>
        <div className="dashboard-hero-index"><span>01</span><i /> WELCOME TO YOUR WORKSPACE</div>
      </section>

      <section className="dashboard-stat-grid" aria-label="School overview">
        {stats.map((stat, index) => (
          <Link key={stat.label} href={stat.href} className="dashboard-stat-link">
            <Card className={`dashboard-stat-card dashboard-stat-card--${stat.accent}`}>
              <CardContent className="dashboard-stat-content">
                <div className="dashboard-stat-top">
                  <span className="dashboard-stat-icon"><stat.icon /></span>
                  <span className="dashboard-stat-arrow"><ArrowUpRight /></span>
                </div>
                <div className="dashboard-stat-number">{loading ? <span className="dashboard-stat-loading">—</span> : new Intl.NumberFormat("en-IN").format(stat.value ?? 0)}</div>
                <div className="dashboard-stat-label">{stat.label}</div>
                <div className="dashboard-stat-note">{stat.note}</div>
                <span className="dashboard-stat-index">0{index + 1} / OVERVIEW</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>

      <section className="dashboard-feed-grid">
        <Card className="dashboard-feed-card">
          <CardContent className="dashboard-feed-content">
            <div className="dashboard-feed-heading">
              <div><span className="page-kicker">THE DIRECTORY</span><h2>Recently added</h2><p>The latest students in your school workspace.</p></div>
              <Link href="/students" className="dashboard-feed-link">Full directory <ArrowUpRight /></Link>
            </div>
            {loading ? <div className="space-y-3"><Skeleton className="h-14" /><Skeleton className="h-14" /><Skeleton className="h-14" /></div> :
              recent.length === 0 ? <EmptyState title="A new chapter starts here" hint="Add the first student to begin building your skills directory." /> :
              <ul className="dashboard-student-list">
                {recent.map((student, index) => (
                  <li key={student.id} className="dashboard-student-row">
                    <span className="dashboard-row-index">{String(index + 1).padStart(2, "0")}</span>
                    <Avatar name={student.full_name} src={student.photo_url} size="sm" />
                    <div className="min-w-0 flex-1">
                      <Link href={`/students/${student.id}`} className="dashboard-student-name">{student.full_name}</Link>
                      <div className="dashboard-student-meta">{student.category?.name ?? "Skill not selected"} <span /> Class {student.class}-{student.section}</div>
                    </div>
                    <div className="dashboard-student-rating"><StudentRatingStars rating={student.rating} /></div>
                    <time className="dashboard-student-date">{formatDate(student.created_at)}</time>
                  </li>
                ))}
              </ul>}
          </CardContent>
        </Card>

        <Card className="dashboard-feed-card dashboard-activity-card">
          <CardContent className="dashboard-feed-content">
            <div className="dashboard-feed-heading">
              <div><span className="page-kicker">SCHOOL WORKSPACE</span><h2>Recent activity</h2><p>A live trail of the latest updates.</p></div>
              <Link href="/activity" className="dashboard-feed-link" aria-label="View all activity">View all <ArrowUpRight /></Link>
            </div>
            {loading ? <div className="space-y-3"><Skeleton className="h-12" /><Skeleton className="h-12" /></div> :
              activity.length === 0 ? <EmptyState title="No activity yet" hint="Actions such as adding or updating a record will appear here." /> :
              <ul className="dashboard-activity-list">
                {activity.map(item => (
                  <li key={item.id} className="dashboard-activity-row">
                    <span className="dashboard-activity-marker"><History /></span>
                    <div className="min-w-0 flex-1">
                      <div className="dashboard-activity-action"><strong>{item.action.replaceAll("_", " ")}</strong><span>{item.entity_type.replaceAll("_", " ")}</span></div>
                      <div className="dashboard-activity-meta">{item.user_email ?? "School staff"} <span /> {formatDate(item.created_at)}</div>
                    </div>
                  </li>
                ))}
              </ul>}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
