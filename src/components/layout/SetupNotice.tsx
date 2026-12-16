import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { AlertTriangle, Database } from "lucide-react";

// Friendly full-screen notice when Supabase env vars or the database schema
// are missing — tells the operator exactly what to set instead of crashing.
export function SetupNotice({
  title = "Setup required",
  children,
}: {
  title?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-navy-100 p-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex justify-center"><Logo /></div>
        <h1 className="text-center font-display text-2xl font-bold">{title}</h1>
        <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="space-y-2">{children}</div>
          </div>
        </div>
        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          <div className="mb-1 flex items-center gap-2 font-semibold"><Database className="h-4 w-4" /> Environment variables (Netlify → Site settings → Environment variables)</div>
          <ul className="list-inside list-disc space-y-0.5">
            <li><code>NEXT_PUBLIC_SUPABASE_URL</code></li>
            <li><code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code></li>
            <li><code>SUPABASE_SERVICE_ROLE_KEY</code> (server only)</li>
            <li><code>SUPABASE_DB_URL</code> (auto-runs the database migration at build)</li>
          </ul>
        </div>
        <p className="mt-4 text-center text-sm text-slate-500">
          See the <Link href="https://github.com/WebsiteCoder07/CM_Shri_School_Skill#readme" target="_blank" className="text-brand-600 hover:underline">README</Link> for step-by-step setup.
        </p>
      </div>
    </div>
  );
}
