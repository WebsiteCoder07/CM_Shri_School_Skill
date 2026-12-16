"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Layers, Users, UserCog, History, Settings, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { Logo } from "./Logo";
import { useState } from "react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/categories", label: "Skill Categories", icon: Layers },
  { href: "/students", label: "All Students", icon: Users },
  { href: "/teachers", label: "Teachers", icon: UserCog, adminOnly: true },
  { href: "/activity", label: "Activity History", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const visible = links.filter(l => !l.adminOnly || profile?.role === "admin");
  const Nav = (
    <nav className="flex flex-col gap-1 p-4">
      {visible.map(l => {
        const active = pathname === l.href || pathname.startsWith(l.href + "/");
        return (
          <Link key={l.href} href={l.href} onClick={()=>setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-brand-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}>
            <l.icon className="h-5 w-5" /> {l.label}
          </Link>
        );
      })}
      <button onClick={signOut} className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-flame-600 hover:bg-flame-50 dark:hover:bg-flame-950/30">
        <LogOut className="h-5 w-5" /> Logout
      </button>
    </nav>
  );
  return (
    <>
      <div className="flex items-center justify-between p-4 lg:hidden border-b dark:border-slate-800">
        <Logo />
        <button onClick={()=>setOpen(!open)} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800">{open ? <X className="h-5 w-5"/> : <Menu className="h-5 w-5"/>}</button>
      </div>
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={()=>setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col -translate-x-full bg-white border-r dark:bg-slate-900 dark:border-slate-800 transition-transform lg:translate-x-0 lg:static ${open ? "translate-x-0" : ""}`}>
        <div className="hidden lg:block p-4 border-b dark:border-slate-800"><Logo /></div>
        {Nav}
        <div className="mt-auto p-4">
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
            <div className="text-sm font-medium truncate">{profile?.full_name}</div>
            <div className="text-xs text-slate-500 truncate">{profile?.email}</div>
            <span className="mt-2 inline-block rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700 capitalize">{profile?.role}</span>
          </div>
        </div>
      </aside>
    </>
  );
}
