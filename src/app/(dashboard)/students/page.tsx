"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/AuthContext";
import { StudentTable } from "@/components/students/StudentTable";
import { StudentForm } from "@/components/students/StudentForm";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Download, Search } from "lucide-react";
import { downloadCSV, studentSortValue } from "@/lib/utils";
import type { SkillCategory, Student } from "@/lib/types";
import toast from "react-hot-toast";

export default function AllStudentsPage() {
  const searchParams = useSearchParams();
  const supabase = createClient();
  const { user, profile } = useAuth();
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [cls, setCls] = useState("");
  const [sec, setSec] = useState("");
  const [cat, setCat] = useState("");
  const [sortKey, setSortKey] = useState("full_name");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 15;
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);

  async function load() {
    setLoading(true);
    const [{ data: cats }, { data: studs }] = await Promise.all([
      supabase.from("skill_categories").select("*").order("name"),
      supabase.from("students").select("*, category:skill_categories(name)").order("full_name"),
    ]);
    setCategories((cats as SkillCategory[]) ?? []);
    setStudents((studs as any) ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, [supabase]);
  useEffect(() => { const v = searchParams.get("q"); if (v !== null) setQ(v); }, [searchParams]);

  const filtered = useMemo(() => {
    let list = students.filter(s =>
      (s.full_name.toLowerCase().includes(q.toLowerCase()) || s.roll_number.toLowerCase().includes(q.toLowerCase())) &&
      (!cls || s.class === cls) && (!sec || s.section === sec) && (!cat || s.category_id === cat)
    );
    return [...list].sort((a: any, b: any) => studentSortValue(a, sortKey).localeCompare(studentSortValue(b, sortKey)));
  }, [students, q, cls, sec, cat, sortKey]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const classes = [...new Set(students.map(s => s.class))];
  const sections = [...new Set(students.map(s => s.section))];

  async function doDelete() {
    if (!deleting) return;
    const { error } = await supabase.from("students").delete().eq("id", deleting.id);
    if (error) { toast.error(error.message); return; }
    await supabase.from("activity_logs").insert({ user_id: user?.id, user_email: profile?.email, action: "deleted", entity_type: "student", entity_id: deleting.id, details: { name: deleting.full_name } });
    toast.success("Student deleted"); setDeleting(null); load();
  }
  function exportCSV() {
    downloadCSV("students.csv", filtered.map(s => ({ Name: s.full_name, Class: s.class, Section: s.section, Roll: s.roll_number, Phone: s.phone_number ?? "", Skill: s.category?.name ?? "", Added: s.created_at })));
    toast.success("CSV exported");
  }

  if (loading) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-64" /></div>;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div><h1 className="font-display text-2xl font-bold">All Students</h1><p className="text-sm text-slate-500">{filtered.length} students across all skills</p></div>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={exportCSV}><Download className="h-4 w-4" /> Export CSV</Button>
          <Button onClick={()=>{ setEditing(null); setOpen(true); }}><Plus className="h-4 w-4" /> Add Student</Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input value={q} onChange={e=>{ setQ(e.target.value); setPage(1); }} placeholder="Search by name or roll number…" className="pl-9" /></div>
        <Select value={cls} onChange={e=>{ setCls(e.target.value); setPage(1); }} className="w-32"><option value="">All classes</option>{classes.map(c=><option key={c} value={c}>{c}</option>)}</Select>
        <Select value={sec} onChange={e=>{ setSec(e.target.value); setPage(1); }} className="w-32"><option value="">All sections</option>{sections.map(s=><option key={s} value={s}>{s}</option>)}</Select>
        <Select value={cat} onChange={e=>{ setCat(e.target.value); setPage(1); }} className="w-48"><option value="">All skills</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</Select>
      </div>
      <StudentTable students={paged} sortKey={sortKey} setSortKey={setSortKey} onEdit={(s)=>{ setEditing(s); setOpen(true); }} onDelete={setDeleting} />
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-500">Page {page} of {totalPages}</span>
        <div className="flex gap-2"><Button variant="outline" size="sm" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</Button><Button variant="outline" size="sm" disabled={page>=totalPages} onClick={()=>setPage(p=>p+1)}>Next</Button></div>
      </div>
      <Dialog open={open} onClose={()=>setOpen(false)} title={editing ? "Edit Student" : "Add Student"}>
        <StudentForm categories={categories} initial={editing} onDone={()=>{ setOpen(false); load(); }} />
      </Dialog>
      <ConfirmDialog open={!!deleting} onClose={()=>setDeleting(null)} onConfirm={doDelete} title="Delete student" message={`Delete ${deleting?.full_name}? This cannot be undone.`} />
    </div>
  );
}
