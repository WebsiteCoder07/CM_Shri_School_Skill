"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { StudentForm } from "@/components/students/StudentForm";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Pencil, Printer, ArrowLeft } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { SkillCategory, Student } from "@/lib/types";

export default function StudentProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const supabase = createClient();
  const [student, setStudent] = useState<Student | null>(null);
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  async function load() {
    setLoading(true);
    const [{ data: s }, { data: cats }] = await Promise.all([
      supabase.from("students").select("*, category:skill_categories(name)").eq("id", id).single(),
      supabase.from("skill_categories").select("*").order("name"),
    ]);
    setStudent(s as any);
    setCategories((cats as SkillCategory[]) ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, [id, supabase]);

  if (loading) return <div className="space-y-4"><Skeleton className="h-40" /><Skeleton className="h-64" /></div>;
  if (!student) return <div className="rounded-2xl border p-12 text-center">Student not found. <Button variant="outline" onClick={()=>router.push("/students")}>Back to students</Button></div>;

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={()=>router.back()}><ArrowLeft className="h-4 w-4" /> Back</Button>
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-6 sm:flex-row">
            <Avatar name={student.full_name} src={student.photo_url} size="xl" />
            <div className="flex-1">
              <h1 className="font-display text-3xl font-bold">{student.full_name}</h1>
              <div className="mt-2 flex flex-wrap gap-2"><Badge>{student.category?.name ?? "—"}</Badge><Badge>Class {student.class} • Section {student.section}</Badge><Badge>Roll {student.roll_number}</Badge></div>
              <dl className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-slate-500">Phone</dt><dd className="font-medium">{student.phone_number ?? "—"}</dd></div>
                <div><dt className="text-slate-500">Date added</dt><dd className="font-medium">{formatDate(student.created_at)}</dd></div>
                <div><dt className="text-slate-500">Last updated</dt><dd className="font-medium">{formatDate(student.updated_at)}</dd></div>
              </dl>
              <div className="mt-5 flex gap-2">
                <Button onClick={()=>setOpen(true)}><Pencil className="h-4 w-4" /> Edit Profile</Button>
                <Button variant="outline" onClick={()=>window.print()}><Printer className="h-4 w-4" /> Print</Button>
              </div>
            </div>
          </div>
          <div className="mt-6 grid gap-4 border-t pt-6 dark:border-slate-800">
            <div><h3 className="font-semibold">Description</h3><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{student.description ?? "—"}</p></div>
            <div><h3 className="font-semibold">Achievements</h3><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{student.achievements ?? "—"}</p></div>
            <div><h3 className="font-semibold">Additional notes</h3><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{student.notes ?? "—"}</p></div>
          </div>
        </CardContent>
      </Card>
      <Dialog open={open} onClose={()=>setOpen(false)} title="Edit Student">
        <StudentForm categories={categories} initial={student} onDone={()=>{ setOpen(false); load(); }} />
      </Dialog>
    </div>
  );
}
