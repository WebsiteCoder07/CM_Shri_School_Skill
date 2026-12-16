// Friendly empty-state illustration (neutral, no gender assumptions).
export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
      <svg width="120" height="96" viewBox="0 0 120 96" fill="none" aria-hidden="true">
        <rect x="18" y="14" width="84" height="66" rx="10" className="fill-slate-100 dark:fill-slate-800" />
        <rect x="26" y="24" width="44" height="6" rx="3" className="fill-brand-200 dark:fill-brand-900" />
        <rect x="26" y="36" width="60" height="6" rx="3" className="fill-slate-200 dark:fill-slate-700" />
        <rect x="26" y="48" width="52" height="6" rx="3" className="fill-slate-200 dark:fill-slate-700" />
        <circle cx="88" cy="66" r="16" className="fill-white stroke-brand-300 dark:fill-slate-900 dark:stroke-brand-700" strokeWidth="3" />
        <path d="M88 60v12M82 66h12" stroke="currentColor" className="text-brand-500" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <p className="mt-3 font-medium text-slate-700 dark:text-slate-200">{title}</p>
      {hint && <p className="mt-1 max-w-xs text-sm text-slate-500">{hint}</p>}
    </div>
  );
}
