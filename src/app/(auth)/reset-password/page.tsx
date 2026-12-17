"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { ArrowRight, KeyRound } from "lucide-react";
import toast from "react-hot-toast";

export default function ResetPage() {
  const router = useRouter();
  const supabase = createClient();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = searchParams.get("code");
    if (code) { router.replace(`/auth/callback?next=/reset-password&code=${encodeURIComponent(code)}`); return; }
    supabase.auth.getSession().then(({ data }) => { if (!data.session) toast("Open the reset link from your email to continue."); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) toast.error(error.message); else { toast.success("Password updated"); router.push("/login"); }
  }

  return (
    <AuthFrame>
      <div className="auth-form-heading">
        <span className="auth-form-eyebrow"><KeyRound /> SECURE PASSWORD RESET</span>
        <h1>Choose a new password.</h1>
        <p>Make it strong and memorable for your next sign-in.</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <div><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} autoComplete="new-password" /></div>
        <Button className="auth-submit-button w-full" disabled={loading}>{loading ? "Updating…" : <>Update password <ArrowRight /></>}</Button>
      </form>
    </AuthFrame>
  );
}
