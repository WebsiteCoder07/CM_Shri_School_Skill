import Link from "next/link";
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/dashboard" className="flex items-center gap-3">
      {/* Official logo: replace public/logo.png with the school's official file and update this component to use <img src="/logo.png"> */}
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-navy-900 text-white font-display font-bold shadow-sm">
        CM
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="font-display font-bold text-slate-900 dark:text-white">CM Shri School</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Student Skills Portal</div>
        </div>
      )}
    </Link>
  );
}
