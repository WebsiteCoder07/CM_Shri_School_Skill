"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import toast from "react-hot-toast";

export default function ForgotPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/reset-password` });
    setLoading(false);
    if (error) toast.error(error.message); else toast.success("Password reset link sent. Check your email.");
  }

  return (
    <AuthFrame>
      <div className="auth-form-heading">
        <span className="auth-form-eyebrow"><Mail /> ACCOUNT RECOVERY</span>
        <h1>Let&apos;s get you back in.</h1>
        <p>We&apos;ll send a secure password reset link to your school email.</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <div><Label htmlFor="recovery-email">Email address</Label><Input id="recovery-email" type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" placeholder="you@school.edu" /></div>
        <Button className="auth-submit-button w-full" disabled={loading}>{loading ? "Sending…" : <>Send reset link <ArrowRight /></>}</Button>
      </form>
      <div className="auth-form-bottom auth-form-bottom--back"><Link href="/login"><ArrowLeft /> Back to sign in</Link></div>
    </AuthFrame>
  );
}
