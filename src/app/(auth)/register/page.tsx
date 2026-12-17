"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/client";
import { Input, Select, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/Logo";
import { SetupNotice } from "@/components/layout/SetupNotice";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { Skeleton } from "@/components/ui/skeleton";
import toast from "react-hot-toast";

type Phase = "checking" | "setup" | "bootstrap" | "restricted" | "admin";

// Account creation is restricted to authorised administrators (server-enforced).
// The first three accounts (bootstrap) may be created by anyone — they become ADMINs.
export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();
  const [phase, setPhase] = useState<Phase>("checking");
  const [full_name, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "teacher">("teacher");
  const [loading, setLoading] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user ?? null;
      if (user) {
        const { data: prof } = await supabase.from("profiles").select("role").eq("id", user.id).single();
        if ((prof as any)?.role === "admin") { setPhase("admin"); return; }
        router.replace("/dashboard");
        return;
      }
      // No session: is this the very first account (bootstrap) or a restricted page?
      const { data: isBootstrap, error } = await supabase.rpc("is_bootstrap");
      if (error) { setPhase("setup"); return; } // schema not applied yet
      setPhase(isBootstrap ? "bootstrap" : "restricted");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (phase === "bootstrap") {
      // First account: public sign-up, auto-promoted to ADMIN by the DB trigger.
      setLoading(true);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      setLoading(false);
      if (error) { toast.error(error.message); return; }
      if (data.session) { toast.success("Welcome! Your admin account is ready."); router.push("/dashboard"); }
      else { setNeedsConfirm(true); toast.success("Check your email to confirm your account."); }
      return;
    }
    // Signed-in admin: create a teacher account via the server-side API.
    setLoading(true);
    try {
      const res = await fetch("/api/admin/create-teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, full_name, role }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to create account");
      toast.success("Account created successfully");
      router.push("/teachers");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!SUPABASE_CONFIGURED) return <SetupNotice title="Connect Supabase to go live" />;
  if (phase === "setup") return <SetupNotice title="Database not initialised" />;

  const isBootstrap = phase === "bootstrap";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-brand-50 via-white to-navy-100 p-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gold-300/40 blur-3xl dark:bg-gold-900/30" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-flame-300/30 blur-3xl dark:bg-flame-900/30" />
      <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <h1 className="text-center font-display text-2xl font-bold">
          {phase === "checking" ? "Checking access…" : isBootstrap ? "Create Admin Account" : "Create Account"}
        </h1>

        {phase === "checking" ? (
          <div className="mt-6 space-y-3"><Skeleton className="h-10" /><Skeleton className="h-10" /><Skeleton className="h-10" /></div>
        ) : phase === "restricted" ? (
          <div className="mt-6 text-center">
            <p className="rounded-xl bg-amber-50 px-4 py-4 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
              Account creation is restricted to authorised administrators. Ask your school administrator to create your teacher account.
            </p>
            <p className="mt-4 text-sm"><Link href="/login" className="text-brand-600 hover:underline">Back to login</Link></p>
          </div>
        ) : needsConfirm ? (
          <div className="mt-6 text-center">
            <p className="rounded-xl bg-brand-50 px-4 py-4 text-sm text-brand-800 dark:bg-brand-950/40 dark:text-brand-200">
              A confirmation email is on its way to <strong>{email}</strong>. Click the link in the email to activate your admin account — you&apos;ll land in the dashboard automatically.
            </p>
            <p className="mt-4 text-sm"><Link href="/login" className="text-brand-600 hover:underline">Back to login</Link></p>
          </div>
        ) : (
          <>
            <p className="mt-1 text-center text-sm text-slate-500">
              {isBootstrap
                ? "Welcome! The first three accounts become school administrators — no manual setup needed."
                : "Admin-only. Create individual teacher accounts — each teacher signs in with their own credentials."}
            </p>
            {isBootstrap && <div className="mt-4"><GoogleButton label="Sign up with Google (becomes admin)" /></div>}
            {isBootstrap && (
              <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-slate-400"><div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />or with email<div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
            )}
            <form onSubmit={submit} className="space-y-4">
              <div><Label>Full name</Label><Input value={full_name} onChange={(e) => setFullName(e.target.value)} required /></div>
              <div><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></div>
              <div><Label>Password (min 6 characters)</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete="new-password" /></div>
              {!isBootstrap && (
                <div><Label>Role</Label>
                  <Select value={role} onChange={(e) => setRole(e.target.value as any)}>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Admin</option>
                  </Select>
                </div>
              )}
              <Button className="w-full" disabled={loading}>{loading ? "Creating…" : "Create account"}</Button>
            </form>
          </>
        )}
        <p className="mt-4 text-center text-sm">Have an account? <Link href="/login" className="text-brand-600 hover:underline">Sign in</Link></p>
      </div>
    </div>
  );
}
