"use client";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { StudentRatingStars } from "@/components/students/StudentRatingStars";
import { formatDate } from "@/lib/utils";
import type { Student } from "@/lib/types";
import { Pencil, Trash2, Eye } from "lucide-react";

export function StudentTable({ students, onEdit, onDelete, sortKey, setSortKey }: { students: Student[]; onEdit: (s: Student) => void; onDelete: (s: Student) => void; sortKey: string; setSortKey: (k: string) => void }) {
  const cols: { key: string; label: string }[] = [
    { key: "full_name", label: "Student" }, { key: "class", label: "Class" }, { key: "section", label: "Section" },
    { key: "roll_number", label: "Roll No." }, { key: "phone_number", label: "Phone" }, { key: "category", label: "Skill" },
    { key: "rating", label: "Rating" }, { key: "created_at", label: "Added" }, { key: "updated_at", label: "Last updated" },
  ];
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full min-w-[1080px] text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800/60">
          <tr>
            {cols.map(c => (
              <th key={c.key} scope="col" aria-sort={sortKey === c.key ? (c.key === "rating" ? "descending" : "ascending") : "none"} className="px-4 py-3 text-left font-medium text-slate-500 dark:text-slate-400">
                <button type="button" onClick={() => setSortKey(c.key)} className="inline-flex items-center gap-1 hover:text-brand-600">
                  {c.label}{sortKey === c.key ? <span aria-hidden="true">{c.key === "rating" ? "↓" : "↑"}</span> : null}
                </button>
              </th>
            ))}
            <th scope="col" className="px-4 py-3 text-right font-medium text-slate-500">Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map(s => (
            <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40">
              <td className="px-4 py-3"><div className="flex items-center gap-3"><Avatar name={s.full_name} src={s.photo_url} size="sm" /><Link href={`/students/${s.id}`} className="font-medium text-brand-700 hover:underline dark:text-brand-300">{s.full_name}</Link></div></td>
              <td className="px-4 py-3">{s.class}</td>
              <td className="px-4 py-3">{s.section}</td>
              <td className="px-4 py-3">{s.roll_number}</td>
              <td className="px-4 py-3">{s.phone_number ?? "—"}</td>
              <td className="px-4 py-3">{s.category?.name ?? "—"}</td>
              <td className="px-4 py-3"><StudentRatingStars rating={s.rating} /></td>
              <td className="px-4 py-3 text-slate-500">{formatDate(s.created_at)}</td>
              <td className="px-4 py-3 text-slate-500">{formatDate(s.updated_at)}</td>
              <td className="px-4 py-3"><div className="flex justify-end gap-1">
                <Link href={`/students/${s.id}`} className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="View"><Eye className="h-4 w-4" /></Link>
                <button onClick={() => onEdit(s)} className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => onDelete(s)} className="rounded-lg p-1.5 text-flame-600 hover:bg-flame-50 dark:hover:bg-flame-950/30" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div></td>
            </tr>
          ))}
          {students.length === 0 && <tr><td colSpan={10} className="px-4 py-12 text-center text-slate-500">No students found. Add your first student to get started.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
