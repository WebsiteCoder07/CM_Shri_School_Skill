"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Users, Pencil, Trash2 } from "lucide-react";
import type { SkillCategory } from "@/lib/types";
export function CategoryCard({ c, onEdit, onDelete, canManage }: { c: SkillCategory; onEdit: (c: SkillCategory)=>void; onDelete: (c: SkillCategory)=>void; canManage: boolean }) {
  return (
    <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <Link href={`/categories/${c.id}`} className="block">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl text-white font-display font-bold" style={{ background: c.color ?? "#2563eb" }}>{(c.name ?? "?").slice(0,1).toUpperCase()}</div>
        <h3 className="font-display text-lg font-semibold group-hover:text-brand-600">{c.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-500">{c.description ?? "No description"}</p>
        <div className="mt-4 flex items-center gap-2 text-sm text-slate-500"><Users className="h-4 w-4" /> {c.student_count ?? 0} students</div>
      </Link>
      {canManage && (
        <div className="absolute right-3 top-3 flex gap-1 opacity-0 transition group-hover:opacity-100">
          <button onClick={()=>onEdit(c)} className="rounded-lg bg-white/90 p-1.5 shadow hover:bg-white dark:bg-slate-800" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
          <button onClick={()=>onDelete(c)} className="rounded-lg bg-white/90 p-1.5 text-flame-600 shadow hover:bg-white dark:bg-slate-800" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
        </div>
      )}
    </motion.div>
  );
}
