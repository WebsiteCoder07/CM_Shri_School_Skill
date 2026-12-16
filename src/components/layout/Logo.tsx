"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

// Uses the official logo file when present at /logo.png (or /logo.jpg, /logo.svg).
// Falls back to a neutral CM monogram until the official file is added —
// never renders a broken image.
const LOGO_SOURCES = ["/logo.jpg", "/logo.png", "/logo.svg"];

export function Logo({ compact = false }: { compact?: boolean }) {
  const [srcIndex, setSrcIndex] = useState(0);
  const src = srcIndex < LOGO_SOURCES.length ? LOGO_SOURCES[srcIndex] : null;

  return (
    <Link href="/dashboard" className="flex items-center gap-3">
      {src ? (
        <Image
          src={src}
          alt="CM Shri School logo"
          width={40}
          height={40}
          className="h-10 w-10 rounded-xl object-contain shadow-sm"
          onError={() => setSrcIndex((i) => i + 1)}
        />
      ) : (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-navy-900 font-display font-bold text-white shadow-sm">
          CM
        </div>
      )}
      {!compact && (
        <div className="leading-tight">
          <div className="font-display font-bold text-slate-900 dark:text-white">CM Shri School</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Student Skills Portal</div>
        </div>
      )}
    </Link>
  );
}
