"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Layers, Users, UserCog, History, Settings, LogOut, Menu, X, ArrowUpRight } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { Avatar } from "@/components/ui/avatar";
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
  const visible = links.filter(link => !link.adminOnly || profile?.role === "admin");

  return (
    <>
      <div className="mobile-sidebar-bar lg:hidden">
        <Logo />
        <button type="button" onClick={() => setOpen(value => !value)} className="icon-button" aria-label={open ? "Close navigation menu" : "Open navigation menu"} aria-expanded={open}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && <button type="button" className="sidebar-scrim lg:hidden" aria-label="Close navigation menu" onClick={() => setOpen(false)} />}
      <aside className={`portal-sidebar ${open ? "portal-sidebar--open" : ""}`}>
        <div className="sidebar-brand hidden lg:flex"><Logo /></div>
        <div className="sidebar-school-mark">
          <span className="sidebar-mark-dot" />
          <span>STUDENT SKILLS PORTAL</span>
          <span className="sidebar-mark-line" />
        </div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <p className="sidebar-nav-label">WORKSPACE</p>
          <div className="sidebar-link-list">
            {visible.map(link => {
              const active = pathname === link.href || pathname.startsWith(link.href + "/");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`sidebar-link ${active ? "sidebar-link--active" : ""}`}
                >
                  <span className="sidebar-link-icon"><link.icon /></span>
                  <span>{link.label}</span>
                  {active && <span className="sidebar-active-indicator" />}
                </Link>
              );
            })}
          </div>
        </nav>
        <div className="sidebar-note">
          <div className="sidebar-note-emblem"><Layers /></div>
          <span className="page-kicker">EVERY SKILL MATTERS</span>
          <p>Recognise the spark.<br /><strong>Make room to grow.</strong></p>
          <ArrowUpRight className="sidebar-note-arrow" />
        </div>
        <div className="sidebar-account">
          <div className="sidebar-account-details">
            <Avatar name={profile?.full_name ?? "School Staff"} src={profile?.avatar_url} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{profile?.full_name ?? "School staff"}</div>
              <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">{profile?.email ?? "Signed in"}</div>
            </div>
            <span className="sidebar-role-badge">{profile?.role ?? "staff"}</span>
          </div>
          <button type="button" onClick={signOut} className="sidebar-signout">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
