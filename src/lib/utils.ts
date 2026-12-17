import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function formatDate(d?: string | null) {
  if (!d) return "—";
  try { return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); } catch { return d; }
}
export function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0,2).map(w=>w[0]?.toUpperCase()).join("") || "?";
}
export function studentSortValue(s: any, key: string): string {
  if (key === "category") return String(s?.category?.name ?? "");
  if (key === "updated_at" || key === "created_at") return String(s?.[key] ?? "");
  return String(s?.[key] ?? "");
}

export function compareStudents(a: any, b: any, key: string): number {
  if (key === "rating") {
    // Higher-rated students first; unrated students stay at the bottom.
    const ratingA = typeof a?.rating === "number" ? a.rating : -1;
    const ratingB = typeof b?.rating === "number" ? b.rating : -1;
    return ratingB - ratingA || String(a?.full_name ?? "").localeCompare(String(b?.full_name ?? ""));
  }
  return studentSortValue(a, key).localeCompare(studentSortValue(b, key));
}
export function downloadCSV(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g,'""')}"`;
  const csv = [headers.join(","), ...rows.map(r=>headers.map(h=>esc(r[h])).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
