"use client";

import Link from "next/link";
import { Compass } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  showSub = false,
}: {
  className?: string;
  showSub?: boolean;
}) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5 group", className)}>
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-cyan-500 to-indigo-600 text-white shadow-md shadow-sky-500/25 transition-transform duration-200 group-hover:scale-105">
        <Compass className="h-5 w-5" strokeWidth={2.2} />
      </div>
      <div className="leading-none">
        <div className="flex items-center gap-1.5">
          <span className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
            TRIPMATE
          </span>
          <span className="rounded-md bg-gradient-to-r from-sky-500 to-cyan-400 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-950">
            AI
          </span>
        </div>
        {showSub && (
          <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400 tracking-wide">
            Travel Intelligence
          </p>
        )}
      </div>
    </Link>
  );
}
