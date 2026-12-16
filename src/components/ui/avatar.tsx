import Image from "next/image";
import { initials } from "@/lib/utils";

const PX = { sm: 32, md: 40, lg: 64, xl: 96 };
const sizes = { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-16 w-16 text-xl", xl: "h-24 w-24 text-3xl" };

export function Avatar({ name, src, size = "md" }: { name: string; src?: string | null; size?: "sm" | "md" | "lg" | "xl" }) {
  if (src) {
    const cls = `${sizes[size]} rounded-full object-cover ring-2 ring-white dark:ring-slate-800`;
    // Local previews (blob/data URLs) can't go through the image optimizer.
    if (src.startsWith("blob:") || src.startsWith("data:")) {
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={src} alt={name} className={cls} />;
    }
    return <Image src={src} alt={name} width={PX[size]} height={PX[size]} className={cls} unoptimized={false} />;
  }
  return (
    <div className={`${sizes[size]} flex items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-brand-200 font-semibold text-brand-800 dark:from-brand-900 dark:to-brand-800 dark:text-brand-100`} aria-label={name}>
      {initials(name)}
    </div>
  );
}

export function DefaultAvatar({ size = "md" }: { size?: "sm" | "md" | "lg" | "xl" }) {
  const s = { sm: "h-8 w-8", md: "h-10 w-10", lg: "h-16 w-16", xl: "h-24 w-24" };
  return (
    <div className={`${s[size]} flex items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-1/2 w-1/2"><path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>
    </div>
  );
}
