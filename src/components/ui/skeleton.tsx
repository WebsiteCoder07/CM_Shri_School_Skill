export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton-shimmer rounded-xl bg-slate-200 dark:bg-slate-800 ${className}`} />;
}
