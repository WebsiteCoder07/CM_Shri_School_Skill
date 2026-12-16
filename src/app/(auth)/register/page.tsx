"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input, Select, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/Logo";
import { Skeleton } from "@/components/ui/skeleton";
import toast from "react-hot-toast";

// Account creation is restricted to authorised administrators (server-enforced).
export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [full_name, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "teacher">("teacher");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user ?? null;
      if (user) {
        const { data } = await supabase.from("profiles").select("role").eq("id", user.id).single();
        const admin = (data as any)?.role === "admin";
        setIsAdmin(admin);
        if (!admin) router.replace("/dashboard");
      }
      setChecking(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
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

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-navy-100 p-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <h1 className="text-center font-display text-2xl font-bold">Create Account</h1>
        {checking ? (
          <div className="mt-6 space-y-3"><Skeleton className="h-10" /><Skeleton className="h-10" /><Skeleton className="h-10" /></div>
        ) : !isAdmin ? (
          <div className="mt-6 text-center">
            <p className="rounded-xl bg-amber-50 px-4 py-4 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
              Account creation is restricted to authorised administrators. Ask your school administrator to create your teacher account.
            </p>
            <p className="mt-4 text-sm"><Link href="/login" className="text-brand-600 hover:underline">Back to login</Link></p>
          </div>
        ) : (
          <>
            <p className="mt-1 text-center text-sm text-slate-500">Admin-only. Create individual teacher accounts — each teacher signs in with their own credentials.</p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div><Label>Full name</Label><Input value={full_name} onChange={(e) => setFullName(e.target.value)} required /></div>
              <div><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
              <div><Label>Password (min 6 characters)</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} /></div>
              <div><Label>Role</Label>
                <Select value={role} onChange={(e) => setRole(e.target.value as any)}>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </Select>
              </div>
              <Button className="w-full" disabled={loading}>{loading ? "Creating…" : "Create account"}</Button>
            </form>
          </>
        )}
        <p className="mt-4 text-center text-sm">Have an account? <Link href="/login" className="text-brand-600 hover:underline">Sign in</Link></p>
      </div>
    </div>
  );
}
