"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/client";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/Logo";
import { SetupNotice } from "@/components/layout/SetupNotice";
import { GoogleButton } from "@/components/auth/GoogleButton";
import toast from "react-hot-toast";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [firstRun, setFirstRun] = useState(false);

  useEffect(() => {
    if (searchParams.get("error")) toast.error("Sign-in didn't complete. Please try again.");
    // Detect first-ever visit (no accounts yet) so we can invite the owner to create the first admin.
    supabase.rpc("is_bootstrap").then(({ data, error }) => {
      if (!error && data === true) setFirstRun(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Welcome back!");
    router.push("/dashboard"); router.refresh();
  }

  if (!SUPABASE_CONFIGURED) {
    return <SetupNotice title="Connect Supabase to go live" />;
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-brand-50 via-white to-navy-100 p-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-900/30" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-navy-200/40 blur-3xl dark:bg-navy-900/30" />
      <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <h1 className="text-center font-display text-2xl font-bold">Teacher Login</h1>
        <p className="mt-1 text-center text-sm text-slate-500">Sign in to manage students and skills</p>
        {firstRun && (
          <div className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-center text-sm text-brand-800 dark:bg-brand-950/40 dark:text-brand-200">
            First time here?{" "}
            <Link href="/register" className="font-semibold underline">Create the first admin account →</Link>
          </div>
        )}
        <div className="mt-6"><GoogleButton /></div>
        <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-slate-400"><div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />or<div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
        <form onSubmit={submit} className="space-y-4">
          <div><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></div>
          <div><Label>Password</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></div>
          <Button className="w-full" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</Button>
        </form>
        <div className="mt-4 flex justify-between text-sm">
          <Link href="/forgot-password" className="text-brand-600 hover:underline">Forgot password?</Link>
          <Link href="/register" className="text-brand-600 hover:underline">Create account (admin)</Link>
        </div>
        <p className="mt-6 text-center text-xs text-slate-400">Access is restricted to authorised school personnel.</p>
      </div>
    </div>
  );
}
