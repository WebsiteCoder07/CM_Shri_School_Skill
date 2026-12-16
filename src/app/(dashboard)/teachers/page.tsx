"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select, Label } from "@/components/ui/input";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar } from "@/components/ui/avatar";
import { Plus, Trash2 } from "lucide-react";
import type { Profile } from "@/lib/types";
import toast from "react-hot-toast";

export default function TeachersPage() {
  const { profile } = useAuth();
  const supabase = createClient();
  const [teachers, setTeachers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [full_name, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin"|"teacher">("teacher");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Profile | null>(null);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("profiles").select("*").order("created_at");
    setTeachers((data as Profile[]) ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, [supabase]);

  if (profile?.role !== "admin") return <div className="rounded-2xl border p-12 text-center"><h1 className="font-display text-xl font-bold">Access restricted</h1><p className="mt-2 text-sm text-slate-500">Only administrators can manage teacher accounts.</p></div>;

  async function createTeacher(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    try {
      const res = await fetch("/api/admin/create-teacher", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, full_name, role }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to create teacher");
      toast.success("Teacher account created");
      setOpen(false); setFullName(""); setEmail(""); setPassword(""); load();
    } catch (err: any) { toast.error(err.message); } finally { setSaving(false); }
  }

  async function changeRole(t: Profile, newRole: "admin"|"teacher") {
    const { error } = await supabase.from("profiles").update({ role: newRole }).eq("id", t.id);
    if (error) toast.error(error.message); else { toast.success(`Role updated to ${newRole}`); load(); }
  }

  async function doDelete() {
    if (!deleting) return;
    const res = await fetch("/api/admin/delete-teacher", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: deleting.id }) });
    const json = await res.json();
    if (!res.ok) { toast.error(json.error ?? "Failed to delete"); return; }
    toast.success("Teacher deleted"); setDeleting(null); load();
  }

  if (loading) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-64" /></div>;
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div><h1 className="font-display text-2xl font-bold">Teachers</h1><p className="text-sm text-slate-500">{teachers.length} accounts</p></div>
        <Button className="ml-auto" onClick={()=>setOpen(true)}><Plus className="h-4 w-4" /> Invite Teacher</Button>
      </div>
      <Card><CardContent className="pt-5">
        <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm">
          <thead><tr className="text-left text-slate-500"><th className="py-2">Teacher</th><th>Email</th><th>Role</th><th>Joined</th><th className="text-right">Actions</th></tr></thead>
          <tbody>{teachers.map(t=>(
            <tr key={t.id} className="border-t dark:border-slate-800">
              <td className="py-3"><div className="flex items-center gap-3"><Avatar name={t.full_name} src={t.avatar_url} size="sm" /><span className="font-medium">{t.full_name}</span></div></td>
              <td>{t.email}</td>
              <td><Select value={t.role} onChange={e=>changeRole(t, e.target.value as any)} className="h-8 w-28"><option value="teacher">Teacher</option><option value="admin">Admin</option></Select></td>
              <td className="text-slate-500">{new Date(t.created_at).toLocaleDateString("en-IN")}</td>
              <td className="text-right"><button onClick={()=>setDeleting(t)} className="rounded-lg p-1.5 text-flame-600 hover:bg-flame-50 dark:hover:bg-flame-950/30" aria-label="Delete"><Trash2 className="h-4 w-4" /></button></td>
            </tr>))}</tbody>
        </table></div>
      </CardContent></Card>
      <Dialog open={open} onClose={()=>setOpen(false)} title="Create Teacher Account">
        <form onSubmit={createTeacher} className="space-y-4">
          <div><Label>Full name</Label><Input value={full_name} onChange={e=>setFullName(e.target.value)} required /></div>
          <div><Label>Email</Label><Input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
          <div><Label>Password</Label><Input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={6} /></div>
          <div><Label>Role</Label><Select value={role} onChange={e=>setRole(e.target.value as any)}><option value="teacher">Teacher</option><option value="admin">Admin</option></Select></div>
          <div className="flex justify-end"><Button disabled={saving}>{saving ? "Creating…" : "Create account"}</Button></div>
        </form>
      </Dialog>
      <ConfirmDialog open={!!deleting} onClose={()=>setDeleting(null)} onConfirm={doDelete} title="Delete teacher" message={`Delete account for ${deleting?.full_name} (${deleting?.email})?`} />
    </div>
  );
}
