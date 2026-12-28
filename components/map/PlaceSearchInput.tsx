"use client";

import React, { useState, useEffect, useRef } from "react";
import { MapPin, Search, Loader2 } from "lucide-react";
import { searchPlaces, type PlaceSuggestion, POPULAR_INDIA_PLACES } from "@/lib/api/maps";
import { cn } from "@/lib/utils";

export function PlaceSearchInput({
  value,
  placeholder = "Search Indian city, beach, hill station...",
  onSelect,
  className,
}: {
  value?: string;
  placeholder?: string;
  onSelect: (place: PlaceSuggestion) => void;
  className?: string;
}) {
  const [query, setQuery] = useState(value || "");
  const [results, setResults] = useState<PlaceSuggestion[]>(POPULAR_INDIA_PLACES.slice(0, 6));
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value !== undefined) setQuery(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(async () => {
      if (query.trim().length < 2) {
        setResults(POPULAR_INDIA_PLACES.slice(0, 6));
        return;
      }
      setLoading(true);
      const data = await searchPlaces(query);
      setResults(data);
      setLoading(false);
    }, 300);
    return () => clearTimeout(t);
  }, [query, open]);

  return (
    <div ref={wrapperRef} className={cn("relative", className)}>
      <div className="relative">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          className="flex h-10 w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/70 pl-9 pr-9 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 transition"
        />
        {loading && (
          <Loader2 className="h-4 w-4 absolute right-3 top-1/2 -translate-y-1/2 text-sky-500 animate-spin" />
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute left-0 right-0 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl z-50 p-1">
          {results.map((place) => (
            <button
              key={place.id}
              type="button"
              onClick={() => {
                setQuery(place.name);
                setOpen(false);
                onSelect(place);
              }}
              className="w-full flex items-start gap-2.5 rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <MapPin className="h-4 w-4 mt-0.5 text-sky-500 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                  {place.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {place.displayName}
                </p>
              </div>
              <span
                className={cn(
                  "text-[10px] px-1.5 py-0.5 rounded-full shrink-0 mt-0.5",
                  place.source === "live"
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-slate-500/15 text-slate-500"
                )}
              >
                {place.source === "live" ? "OSM" : "Preset"}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
