"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Layers, Users, Pencil, Trash2, ArrowUpRight } from "lucide-react";
import type { SkillCategory } from "@/lib/types";

export function CategoryCard({ c, onEdit, onDelete, canManage }: { c: SkillCategory; onEdit: (c: SkillCategory) => void; onDelete: (c: SkillCategory) => void; canManage: boolean }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: .28, ease: [.22, 1, .36, 1] }}
      className="category-card group"
    >
      <div aria-hidden="true" className="category-card-glow" style={{ backgroundColor: c.color ?? "#2f5478" }} />
      <Link href={`/categories/${c.id}`} className="category-card-link">
        <div className="category-card-topline"><span>SKILL AREA</span><ArrowUpRight /></div>
        <div className="category-card-icon" style={{ backgroundColor: c.color ?? "#2f5478" }}><Layers /></div>
        <h3>{c.name}</h3>
        <p className="category-card-description">{c.description ?? "No description provided."}</p>
        <div className="category-card-footer"><span><Users /> {c.student_count ?? 0} students</span><span className="category-card-open">Open category <ArrowUpRight /></span></div>
      </Link>
      {canManage && (
        <div className="category-card-actions">
          <button type="button" onClick={() => onEdit(c)} aria-label={`Edit ${c.name}`}><Pencil /></button>
          <button type="button" onClick={() => onDelete(c)} aria-label={`Delete ${c.name}`}><Trash2 /></button>
        </div>
      )}
    </motion.article>
  );
}
