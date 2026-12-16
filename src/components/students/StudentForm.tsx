"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/AuthContext";
import { Input, Textarea, Select, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import type { SkillCategory, Student } from "@/lib/types";
import toast from "react-hot-toast";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export function StudentForm({ categories, initial, defaultCategoryId, onDone }: { categories: SkillCategory[]; initial?: Student | null; defaultCategoryId?: string; onDone: () => void }) {
  const { user, profile } = useAuth();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(initial?.photo_url ?? null);
  const [form, setForm] = useState({
    full_name: initial?.full_name ?? "",
    class: initial?.class ?? "",
    section: initial?.section ?? "A",
    roll_number: initial?.roll_number ?? "",
    phone_number: initial?.phone_number ?? "",
    category_id: initial?.category_id ?? defaultCategoryId ?? categories[0]?.id ?? "",
    description: initial?.description ?? "",
    achievements: initial?.achievements ?? "",
    notes: initial?.notes ?? "",
  });
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!ALLOWED.includes(f.type)) { toast.error("Only JPG, JPEG, PNG or WebP allowed"); return; }
    if (f.size > MAX_SIZE) { toast.error("Image must be under 5 MB"); return; }
    setPhotoFile(f);
    setPhotoPreview(URL.createObjectURL(f));
  }

  async function logActivity(action: string, entityId: string, details: Record<string, unknown>) {
    await supabase.from("activity_logs").insert({ user_id: user?.id, user_email: profile?.email, action, entity_type: "student", entity_id: entityId, details });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.full_name.trim() || !form.class.trim() || !form.roll_number.trim() || !form.category_id) { toast.error("Please fill required fields"); return; }
    setLoading(true);
    try {
      let photo_url = initial?.photo_url ?? null;
      let photo_path = initial?.photo_path ?? null;
      if (photoFile) {
        const ext = photoFile.name.split(".").pop() ?? "jpg";
        const path = `${form.category_id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: upErr } = await supabase.storage.from("student-photos").upload(path, photoFile, { upsert: true });
        if (upErr) throw upErr;
        const { data } = supabase.storage.from("student-photos").getPublicUrl(path);
        photo_url = data.publicUrl; photo_path = path;
        if (initial?.photo_path && initial.photo_path !== path) {
          await supabase.storage.from("student-photos").remove([initial.photo_path]);
        }
      }
      const payload = { ...form, phone_number: form.phone_number || null, description: form.description || null, achievements: form.achievements || null, notes: form.notes || null, photo_url, photo_path };
      if (initial) {
        const { error } = await supabase.from("students").update(payload).eq("id", initial.id);
        if (error) throw error;
        await logActivity("updated", initial.id, { name: form.full_name });
        toast.success("Student updated");
      } else {
        const { data, error } = await supabase.from("students").insert({ ...payload, created_by: user?.id }).select().single();
        if (error) throw error;
        await logActivity("created", data.id, { name: form.full_name });
        toast.success("Student added");
      }
      onDone();
    } catch (err: any) {
      if (String(err?.message ?? err).includes("students_roll_unique")) toast.error("Duplicate roll number in this class & section");
      else toast.error(err?.message ?? "Failed to save student");
    } finally { setLoading(false); }
  }

  async function removePhoto() {
    if (initial?.photo_path) { await supabase.storage.from("student-photos").remove([initial.photo_path]); }
    setPhotoFile(null); setPhotoPreview(null);
    if (initial) {
      await supabase.from("students").update({ photo_url: null, photo_path: null }).eq("id", initial.id);
      toast.success("Photo removed");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-center gap-4">
        <Avatar name={form.full_name || "Student"} src={photoPreview} size="lg" />
        <div>
          <Label>Student photograph (JPG/PNG/WebP, max 5 MB)</Label>
          <div className="flex gap-2">
            <Input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPhoto} className="h-9 text-xs" />
            {photoPreview && <Button type="button" variant="outline" size="sm" onClick={removePhoto}>Remove</Button>}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div><Label>Full name *</Label><Input value={form.full_name} onChange={e=>set("full_name", e.target.value)} required /></div>
        <div><Label>Class *</Label><Input value={form.class} onChange={e=>set("class", e.target.value)} placeholder="e.g. 8" required /></div>
        <div><Label>Section *</Label><Input value={form.section} onChange={e=>set("section", e.target.value)} placeholder="A" required /></div>
        <div><Label>Roll number *</Label><Input value={form.roll_number} onChange={e=>set("roll_number", e.target.value)} required /></div>
        <div><Label>Phone number</Label><Input value={form.phone_number} onChange={e=>set("phone_number", e.target.value)} placeholder="Parent / guardian" /></div>
        <div><Label>Skill category *</Label>
          <Select value={form.category_id} onChange={e=>set("category_id", e.target.value)} required>
            {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </div>
      </div>
      <div><Label>Description</Label><Textarea value={form.description} onChange={e=>set("description", e.target.value)} /></div>
      <div><Label>Achievements</Label><Textarea value={form.achievements} onChange={e=>set("achievements", e.target.value)} /></div>
      <div><Label>Additional notes</Label><Textarea value={form.notes} onChange={e=>set("notes", e.target.value)} /></div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit" disabled={loading}>{loading ? "Saving…" : initial ? "Update student" : "Add student"}</Button>
      </div>
    </form>
  );
}
