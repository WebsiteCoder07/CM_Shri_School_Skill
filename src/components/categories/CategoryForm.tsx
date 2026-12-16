"use client";
import { useState } from "react";
import { Input, Textarea, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { SkillCategory } from "@/lib/types";
export function CategoryForm({ initial, onSubmit, loading }: { initial?: SkillCategory | null; onSubmit: (v: { name: string; description: string; icon: string; color: string }) => void; loading: boolean }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "Sparkles");
  const [color, setColor] = useState(initial?.color ?? "#2563eb");
  return (
    <form onSubmit={e=>{e.preventDefault(); onSubmit({ name, description, icon, color });}} className="space-y-4">
      <div><Label>Category name *</Label><Input value={name} onChange={e=>setName(e.target.value)} required /></div>
      <div><Label>Description</Label><Textarea value={description} onChange={e=>setDescription(e.target.value)} /></div>
      <div className="grid grid-cols-2 gap-4">
        <div><Label>Icon name (Lucide)</Label><Input value={icon} onChange={e=>setIcon(e.target.value)} /></div>
        <div><Label>Accent color</Label><Input type="color" value={color} onChange={e=>setColor(e.target.value)} className="h-10 p-1" /></div>
      </div>
      <div className="flex justify-end"><Button type="submit" disabled={loading}>{loading ? "Saving…" : initial ? "Update category" : "Create category"}</Button></div>
    </form>
  );
}
