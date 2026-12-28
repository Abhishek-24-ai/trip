import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { differenceInCalendarDays, format, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number, showDecimals = false): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(safe);
}

export function formatKm(km: number): string {
  const safe = Number.isFinite(km) ? km : 0;
  return `${safe >= 100 ? Math.round(safe).toLocaleString("en-IN") : safe.toFixed(1)} km`;
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes || 0));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function getTripDays(startDate: string, endDate: string): number {
  try {
    const start = parseISO(startDate);
    const end = parseISO(endDate);
    const diff = differenceInCalendarDays(end, start);
    return Math.max(1, diff + 1);
  } catch {
    return 1;
  }
}

export function formatShortDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "dd MMM yyyy");
  } catch {
    return dateStr;
  }
}

export function formatDateRange(startDate: string, endDate: string): string {
  try {
    const s = parseISO(startDate);
    const e = parseISO(endDate);
    if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
      return `${format(s, "dd")}–${format(e, "dd MMM yyyy")}`;
    }
    return `${format(s, "dd MMM")} – ${format(e, "dd MMM yyyy")}`;
  } catch {
    return `${startDate} – ${endDate}`;
  }
}

export function getInitials(name: string): string {
  if (!name) return "TM";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function uid(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export const AVATAR_COLORS = [
  "#0284c7",
  "#06b6d4",
  "#6366f1",
  "#0d9488",
  "#f59e0b",
  "#ec4899",
  "#10b981",
  "#8b5cf6",
];

export const CATEGORY_META: Record<
  string,
  { label: string; color: string; bgClass: string }
> = {
  fuel: { label: "Fuel", color: "#0ea5e9", bgClass: "bg-sky-500/15 text-sky-600 dark:text-sky-400" },
  toll: { label: "Tolls", color: "#6366f1", bgClass: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400" },
  parking: { label: "Parking", color: "#64748b", bgClass: "bg-slate-500/15 text-slate-600 dark:text-slate-300" },
  stay: { label: "Stay", color: "#8b5cf6", bgClass: "bg-violet-500/15 text-violet-600 dark:text-violet-400" },
  food: { label: "Food", color: "#f59e0b", bgClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  tickets: { label: "Tickets", color: "#ec4899", bgClass: "bg-pink-500/15 text-pink-600 dark:text-pink-400" },
  transport: { label: "Transport", color: "#06b6d4", bgClass: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400" },
  shopping: { label: "Shopping", color: "#14b8a6", bgClass: "bg-teal-500/15 text-teal-600 dark:text-teal-400" },
  emergency: { label: "Emergency", color: "#ef4444", bgClass: "bg-red-500/15 text-red-600 dark:text-red-400" },
  other: { label: "Other", color: "#94a3b8", bgClass: "bg-slate-500/15 text-slate-600 dark:text-slate-400" },
};
