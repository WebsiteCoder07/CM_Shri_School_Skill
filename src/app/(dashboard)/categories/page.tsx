"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/AuthContext";
import { CategoryCard } from "@/components/categories/CategoryCard";
import { CategoryForm } from "@/components/categories/CategoryForm";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Select, Label } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Plus, Search } from "lucide-react";
import type { SkillCategory } from "@/lib/types";
import toast from "react-hot-toast";

export default function CategoriesPage() {
  const { profile, user } = useAuth();
  const supabase = createClient();
  const canManage = profile?.role === "admin";
  const [items, setItems] = useState<SkillCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SkillCategory | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<SkillCategory | null>(null);
  const [reassignTo, setReassignTo] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("skill_categories").select("*").order("name");
    const cats = (data as SkillCategory[]) ?? [];
    const { data: counts } = await supabase.from("students").select("category_id");
    const map: Record<string, number> = {};
    (counts ?? []).forEach((r: any) => { map[r.category_id] = (map[r.category_id] ?? 0) + 1; });
    setItems(cats.map(c => ({ ...c, student_count: map[c.id] ?? 0 })));
    setLoading(false);
  }
  useEffect(() => { load(); }, [supabase]);

  async function save(v: { name: string; description: string; icon: string; color: string }) {
    setSaving(true);
    try {
      if (editing) {
        const { error } = await supabase.from("skill_categories").update(v).eq("id", editing.id);
        if (error) throw error;
        await supabase.from("activity_logs").insert({ user_id: user?.id, user_email: profile?.email, action: "updated", entity_type: "skill_category", entity_id: editing.id, details: { name: v.name } });
        toast.success("Category updated");
      } else {
        const { data, error } = await supabase.from("skill_categories").insert({ ...v, created_by: user?.id }).select().single();
        if (error) throw error;
        await supabase.from("activity_logs").insert({ user_id: user?.id, user_email: profile?.email, action: "created", entity_type: "skill_category", entity_id: data.id, details: { name: v.name } });
        toast.success("Category created");
      }
      setOpen(false); setEditing(null); load();
    } catch (e: any) { toast.error(e.message ?? "Failed to save"); } finally { setSaving(false); }
  }

  async function doDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      const count = deleting.student_count ?? 0;
      if (count > 0) {
        if (!reassignTo) { toast.error("Select a category to reassign students, or archive is not supported — reassign first."); setDeleteLoading(false); return; }
        const { error: reErr } = await supabase.from("students").update({ category_id: reassignTo }).eq("category_id", deleting.id);
        if (reErr) throw reErr;
      }
      const { error } = await supabase.from("skill_categories").delete().eq("id", deleting.id);
      if (error) throw error;
      await supabase.from("activity_logs").insert({ user_id: user?.id, user_email: profile?.email, action: "deleted", entity_type: "skill_category", entity_id: deleting.id, details: { name: deleting.name } });
      toast.success("Category deleted. Students were reassigned safely.");
      setDeleting(null); load();
    } catch (e: any) { toast.error(e.message ?? "Failed to delete"); } finally { setDeleteLoading(false); }
  }

  const filtered = items.filter(c => c.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div><h1 className="font-display text-2xl font-bold">Skill Categories</h1><p className="text-sm text-slate-500">{items.length} categories • Click a card to manage its students</p></div>
        <div className="ml-auto flex gap-2">
          <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search categories…" className="pl-9 w-56" /></div>
          {canManage && <Button onClick={()=>{ setEditing(null); setOpen(true); }}><Plus className="h-4 w-4" /> New Category</Button>}
        </div>
      </div>
      {!canManage && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">Only administrators can create, edit or delete categories. You can view categories and manage students.</p>}
      {loading ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"><Skeleton className="h-40" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div> :
        filtered.length === 0 ? <div className="rounded-2xl border border-dashed"><EmptyState title="No categories found" hint={canManage ? "Create your first skill category to get started." : undefined} /></div> :
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(c => <CategoryCard key={c.id} c={c} canManage={canManage} onEdit={(x)=>{ setEditing(x); setOpen(true); }} onDelete={(x)=>{ setDeleting(x); setReassignTo(""); }} />)}
        </div>}
      <Dialog open={open} onClose={()=>setOpen(false)} title={editing ? "Edit Category" : "New Category"}>
        <CategoryForm initial={editing} onSubmit={save} loading={saving} />
      </Dialog>
      <Dialog open={!!deleting} onClose={()=>setDeleting(null)} title="Delete category">
        <p className="text-sm text-slate-600 dark:text-slate-300">Delete <strong>{deleting?.name}</strong>? This will <strong>never</strong> silently delete students. {(deleting?.student_count ?? 0) > 0 ? <>Reassign its {deleting?.student_count} students to another category first:</> : "This category has no students."}</p>
        {(deleting?.student_count ?? 0) > 0 && (
          <div className="mt-4"><Label>Reassign students to</Label>
            <Select value={reassignTo} onChange={e=>setReassignTo(e.target.value)}>
              <option value="">Select category…</option>
              {items.filter(i=>i.id!==deleting?.id).map(i=><option key={i.id} value={i.id}>{i.name}</option>)}
            </Select>
          </div>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={()=>setDeleting(null)}>Cancel</Button>
          <Button variant="danger" onClick={doDelete} disabled={deleteLoading}>{deleteLoading ? "Deleting…" : "Delete category"}</Button>
        </div>
      </Dialog>
    </div>
  );
}
