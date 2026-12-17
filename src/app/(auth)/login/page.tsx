"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient, SUPABASE_CONFIGURED } from "@/lib/supabase/client";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SetupNotice } from "@/components/layout/SetupNotice";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { ArrowRight, LockKeyhole } from "lucide-react";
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
    // Detect open admin spots (fewer than 3 accounts) so visitors can create an admin account.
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

  if (!SUPABASE_CONFIGURED) return <SetupNotice title="Connect Supabase to go live" />;

  return (
    <AuthFrame>
      <div className="auth-form-heading">
        <span className="auth-form-eyebrow"><LockKeyhole /> STAFF SIGN IN</span>
        <h1>Welcome back.</h1>
        <p>Sign in to manage students and skills.</p>
      </div>
      {firstRun && (
        <div className="auth-bootstrap-banner">
          <div><span className="auth-banner-indicator" /><span>Admin onboarding is open</span></div>
          <Link href="/register">Create an admin account <ArrowRight /></Link>
        </div>
      )}
      <div className="auth-google-button"><GoogleButton /></div>
      <div className="auth-divider"><span /> or continue with email <span /></div>
      <form onSubmit={submit} className="space-y-4">
        <div><Label htmlFor="login-email">Email address</Label><Input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@school.edu" /></div>
        <div>
          <div className="auth-label-row"><Label htmlFor="login-password">Password</Label><Link href="/forgot-password">Forgot password?</Link></div>
          <Input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" placeholder="Enter your password" />
        </div>
        <Button className="auth-submit-button w-full" disabled={loading}>{loading ? "Signing in…" : <>Sign in to workspace <ArrowRight /></>}</Button>
      </form>
      <div className="auth-form-bottom">
        <span>Access is restricted to authorised school personnel.</span>
        <Link href="/register">Create account</Link>
      </div>
    </AuthFrame>
  );
}
