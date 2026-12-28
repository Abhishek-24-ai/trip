"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  MapPin,
  Calculator,
  ReceiptIndianRupee,
  Users,
  ArrowLeft,
} from "lucide-react";
import { cn, formatDateRange } from "@/lib/utils";
import { Badge, DataBadge } from "@/components/ui";
import type { Trip } from "@/types";

export function TripSubNav({ trip }: { trip: Trip }) {
  const pathname = usePathname();
  const base = `/trips/${trip.id}`;

  const tabs = [
    { href: base, label: "Overview", icon: LayoutGrid },
    { href: `${base}/map`, label: "Map & GPS", icon: MapPin },
    { href: `${base}/budget`, label: "Budget & Cost", icon: Calculator },
    { href: `${base}/expenses`, label: "Group Expenses", icon: ReceiptIndianRupee },
    { href: `${base}/members`, label: "Members & Invites", icon: Users },
  ];

  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            href="/trips"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-sky-500 mb-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Trips
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {trip.title}
            </h1>
            {trip.isDemo && <DataBadge source="demo" />}
            <Badge variant="neutral" className="capitalize">
              {trip.status}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {trip.originName} → {trip.destinations.map((d) => d.name).join(" → ") || "Destination TBD"} ·{" "}
            {formatDateRange(trip.startDate, trip.endDate)} · {trip.travellersCount} travellers
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[var(--border)]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition",
                active
                  ? "bg-sky-500/15 text-sky-600 dark:text-sky-400"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
