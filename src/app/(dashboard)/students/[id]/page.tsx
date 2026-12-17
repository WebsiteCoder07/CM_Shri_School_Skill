"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/AuthContext";
import { StudentForm } from "@/components/students/StudentForm";
import { StudentRatingStars } from "@/components/students/StudentRatingStars";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/input";
import { Pencil, Printer, ArrowLeft } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { SkillCategory, Student } from "@/lib/types";
import toast from "react-hot-toast";

export default function StudentProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const supabase = createClient();
  const { profile } = useAuth();
  const [student, setStudent] = useState<Student | null>(null);
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [ratingDraft, setRatingDraft] = useState("");
  const [savingRating, setSavingRating] = useState(false);

  async function load() {
    setLoading(true);
    const [{ data: s }, { data: cats }] = await Promise.all([
      supabase.from("students").select("*, category:skill_categories(name)").eq("id", id).single(),
      supabase.from("skill_categories").select("*").order("name"),
    ]);
    setStudent(s as Student | null);
    setRatingDraft(s?.rating == null ? "" : String(s.rating));
    setCategories((cats as SkillCategory[]) ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, [id, supabase]);

  async function saveRating(e: React.FormEvent) {
    e.preventDefault();
    if (!student || profile?.role !== "admin") return;

    const rating = ratingDraft === "" ? null : Number(ratingDraft);
    if (rating !== null && (!Number.isFinite(rating) || rating < 0.5 || rating > 5 || !Number.isInteger(rating * 2))) {
      toast.error("Choose a rating from 0.5 to 5 stars in half-star steps");
      return;
    }
    if (rating === (student.rating ?? null)) {
      toast.success("Rating is already up to date");
      return;
    }

    setSavingRating(true);
    try {
      const { data, error } = await supabase.from("students").update({ rating }).eq("id", student.id).select("id, rating").single();
      if (error) throw error;
      const savedRating = (data?.rating as number | null) ?? null;
      setStudent(current => current ? { ...current, rating: savedRating } : current);
      setRatingDraft(savedRating == null ? "" : String(savedRating));
      toast.success(savedRating == null ? "Rating cleared" : "Rating saved");
    } catch (error: any) {
      toast.error(error?.message ?? "Could not save rating");
    } finally {
      setSavingRating(false);
    }
  }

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
            <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between" aria-labelledby="student-rating-heading">
              <div>
                <h3 id="student-rating-heading" className="font-semibold">Student rating</h3>
                <p className="mb-2 mt-1 text-sm text-slate-500">Visible to teachers and administrators</p>
                <StudentRatingStars rating={student.rating} size="md" />
              </div>
              {profile?.role === "admin" ? (
                <form onSubmit={saveRating} className="flex flex-col gap-2 sm:min-w-56 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <label htmlFor="student-rating-select" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Change rating</label>
                    <Select id="student-rating-select" value={ratingDraft} onChange={event => setRatingDraft(event.target.value)} disabled={savingRating}>
                      <option value="">Not rated</option>
                      {Array.from({ length: 10 }, (_, index) => {
                        const value = (index + 1) / 2;
                        return <option key={value} value={value.toFixed(1)}>{value.toFixed(1)} stars</option>;
                      })}
                    </Select>
                  </div>
                  <Button type="submit" disabled={savingRating}>{savingRating ? "Saving…" : "Save rating"}</Button>
                </form>
              ) : (
                <p className="text-sm text-slate-500">Only administrators can change ratings.</p>
              )}
            </section>
          </div>
        </CardContent>
      </Card>
      <Dialog open={open} onClose={()=>setOpen(false)} title="Edit Student">
        <StudentForm categories={categories} initial={student} onDone={()=>{ setOpen(false); load(); }} />
      </Dialog>
    </div>
  );
}
