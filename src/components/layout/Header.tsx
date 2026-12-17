"use client";

import { useState, useEffect } from "react";
import { Search, Sun, Moon, ArrowUpRight } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { Avatar } from "@/components/ui/avatar";

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/students": "Students",
  "/categories": "Skill categories",
  "/teachers": "School team",
  "/activity": "Activity history",
  "/settings": "Settings",
};

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { profile } = useAuth();
  const [q, setQ] = useState("");
  const [dark, setDark] = useState(false);

  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    router.push(`/students?q=${encodeURIComponent(q)}`);
  }

  const pageTitle = pageTitles[pathname] ?? (pathname.startsWith("/students/") ? "Student profile" : pathname.startsWith("/categories/") ? "Category details" : "School workspace");

  return (
    <header className="portal-header">
      <div className="header-page-context hidden sm:block">
        <span className="page-kicker">CM SHRI SCHOOL</span>
        <span className="header-page-title">{pageTitle}</span>
      </div>
      <form onSubmit={submit} className="header-search" role="search">
        <Search className="header-search-icon" aria-hidden="true" />
        <input
          value={q}
          onChange={event => setQ(event.target.value)}
          placeholder="Find a student by name or roll number"
          aria-label="Search students by name or roll number"
        />
        <kbd className="hidden md:inline-flex">ENTER</kbd>
      </form>
      <div className="header-actions">
        <div className="header-user hidden xl:flex">
          <Avatar name={profile?.full_name ?? "School staff"} src={profile?.avatar_url} size="sm" />
          <div className="min-w-0">
            <div className="max-w-32 truncate text-xs font-semibold text-slate-800 dark:text-slate-100">{profile?.full_name ?? "School staff"}</div>
            <div className="text-[10px] capitalize text-slate-500">{profile?.role ?? "staff"} access</div>
          </div>
        </div>
        <button type="button" onClick={toggleTheme} className="icon-button theme-toggle" aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} title="Toggle colour theme">
          {dark ? <Sun /> : <Moon />}
        </button>
        <button type="button" onClick={() => router.push("/settings")} className="header-settings-shortcut hidden md:flex" aria-label="Open settings">
          Workspace <ArrowUpRight />
        </button>
      </div>
    </header>
  );
}
