import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export function Button({ className, variant = "primary", size = "md", ...props }: ButtonProps) {
  const base = "group/button inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 dark:focus-visible:ring-offset-slate-950";
  const variants = {
    primary: "bg-gradient-to-r from-brand-600 to-brand-700 text-white shadow-[0_8px_18px_rgba(47,84,120,.19)] hover:-translate-y-0.5 hover:from-brand-500 hover:to-brand-600 hover:shadow-[0_12px_26px_rgba(47,84,120,.26)] active:shadow-sm",
    secondary: "bg-navy-950 text-white shadow-sm hover:-translate-y-0.5 hover:bg-navy-900 hover:shadow-soft dark:bg-slate-700 dark:hover:bg-slate-600",
    outline: "border border-slate-200 bg-white/90 text-slate-700 shadow-sm hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-50/70 hover:text-brand-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800",
    ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
    danger: "bg-gradient-to-r from-flame-600 to-flame-700 text-white shadow-sm hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(217,63,26,.2)]",
  };
  const sizes = { sm: "h-9 px-3.5 text-xs", md: "h-10 px-4 text-sm", lg: "h-12 px-6 text-sm" };
  return <button className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}
