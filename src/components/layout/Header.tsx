"use client";
import { useState, useEffect } from "react";
import { Search, Sun, Moon } from "lucide-react";
import { useRouter } from "next/navigation";
export function Header() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }
  function submit(e: React.FormEvent) { e.preventDefault(); router.push(`/students?q=${encodeURIComponent(q)}`); }
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 lg:px-6">
      <form onSubmit={submit} className="relative flex-1 max-w-xl">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Global search students by name or roll number…" className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800" />
      </form>
      <div className="ml-auto flex items-center gap-2">
        <button onClick={toggleTheme} className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Toggle theme">{dark ? <Sun className="h-5 w-5"/> : <Moon className="h-5 w-5"/>}</button>
      </div>
    </header>
  );
}
