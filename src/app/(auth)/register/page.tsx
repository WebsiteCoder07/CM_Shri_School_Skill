"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/client";
import { Input, Select, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SetupNotice } from "@/components/layout/SetupNotice";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { ArrowRight, UserRoundPlus } from "lucide-react";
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
      if (error) { setPhase("setup"); return; }
      setPhase(isBootstrap ? "bootstrap" : "restricted");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (phase === "bootstrap") {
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
    <AuthFrame>
      <div className="auth-form-heading">
        <span className="auth-form-eyebrow"><UserRoundPlus /> {isBootstrap ? "ADMIN ONBOARDING" : "SCHOOL TEAM"}</span>
        <h1>{phase === "checking" ? "Checking access…" : isBootstrap ? "Create admin account." : phase === "restricted" ? "Registration closed." : "Create account."}</h1>
        {phase !== "restricted" && phase !== "checking" && !needsConfirm && (
          <p>{isBootstrap ? "The first three accounts become school administrators." : "Create an individual staff account with the right access."}</p>
        )}
      </div>

      {phase === "checking" ? (
        <div className="mt-7 space-y-3"><Skeleton className="h-11" /><Skeleton className="h-11" /><Skeleton className="h-11" /></div>
      ) : phase === "restricted" ? (
        <div className="auth-state-panel auth-state-panel--quiet">
          <p>Account creation is restricted to authorised administrators. Ask your school administrator to create your teacher account.</p>
          <Link href="/login">Back to login <ArrowRight /></Link>
        </div>
      ) : needsConfirm ? (
        <div className="auth-state-panel">
          <p>A confirmation email is on its way to <strong>{email}</strong>. Click the link in the email to activate your admin account — you&apos;ll land in the dashboard automatically.</p>
          <Link href="/login">Back to login <ArrowRight /></Link>
        </div>
      ) : (
        <>
          {isBootstrap && <div className="auth-google-button auth-register-google"><GoogleButton label="Sign up with Google (becomes admin)" /></div>}
          {isBootstrap && <div className="auth-divider"><span /> or with email <span /></div>}
          <form onSubmit={submit} className="space-y-4">
            <div><Label htmlFor="register-name">Full name</Label><Input id="register-name" value={full_name} onChange={(e) => setFullName(e.target.value)} required autoComplete="name" /></div>
            <div><Label htmlFor="register-email">Email address</Label><Input id="register-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@school.edu" /></div>
            <div><Label htmlFor="register-password">Password (min 6 characters)</Label><Input id="register-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete="new-password" /></div>
            {!isBootstrap && (
              <div><Label htmlFor="register-role">Role</Label>
                <Select id="register-role" value={role} onChange={(e) => setRole(e.target.value as "admin" | "teacher")}>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </Select>
              </div>
            )}
            <Button className="auth-submit-button w-full" disabled={loading}>{loading ? "Creating…" : <>Create account <ArrowRight /></>}</Button>
          </form>
        </>
      )}
      <div className="auth-form-bottom"><span>Have an account?</span><Link href="/login">Sign in</Link></div>
    </AuthFrame>
  );
}
