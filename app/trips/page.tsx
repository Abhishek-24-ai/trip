"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Plus, Search, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { Badge, Button, Card, DataBadge, EmptyState, Input } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import { calculateTripBudget } from "@/lib/calculations/trip-budget";
import { formatDateRange, formatINR, formatKm } from "@/lib/utils";

export default function TripsListPage() {
  const { trips, deleteTrip } = useApp();
  const [query, setQuery] = useState("");

  const filtered = trips.filter(
    (t) =>
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.originName.toLowerCase().includes(query.toLowerCase()) ||
      t.destinations.some((d) => d.name.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">My Trips</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              All your planned road trips, rail journeys, and group escapes.
            </p>
          </div>
          <Link href="/trips/new">
            <Button>
              <Plus className="h-4 w-4" />
              Create New Trip
            </Button>
          </Link>
        </div>

        <div className="relative max-w-md">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search by trip title, origin, or destination..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<MapPin className="h-6 w-6" />}
            title="No matching trips"
            description="Create a new multi-destination trip to start calculating costs and splitting expenses."
            action={
              <Link href="/trips/new">
                <Button>Plan a Trip</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((trip) => {
              const budget = calculateTripBudget(trip);
              return (
                <Card key={trip.id} className="overflow-hidden flex flex-col hover:border-sky-500/40 transition">
                  <div className="h-36 bg-gradient-to-br from-slate-900 via-sky-950 to-indigo-950 relative">
                    {trip.coverImage && (
                      <img src={trip.coverImage} alt={trip.title} className="h-full w-full object-cover opacity-80" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <Badge variant="neutral" className="capitalize bg-slate-900/70 text-white border-white/15">
                        {trip.tripType.replace("_", " ")}
                      </Badge>
                      {trip.isDemo && <DataBadge source="demo" />}
                    </div>
                    <div className="absolute bottom-3 left-3 right-3">
                      <Link href={`/trips/${trip.id}`} className="font-bold text-white text-lg hover:text-sky-300 transition block truncate">
                        {trip.title}
                      </Link>
                      <p className="text-xs text-slate-200 truncate">
                        {trip.originName} → {trip.destinations.map((d) => d.name).join(" → ") || "TBD"}
                      </p>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-sky-500" />
                        {formatDateRange(trip.startDate, trip.endDate)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-cyan-500" />
                        {trip.travellersCount} travellers
                      </span>
                      <span>One-way: {formatKm(trip.route?.distanceKm || 0)}</span>
                      <span className="capitalize">Mode: {trip.transportMode.replace("_", " ")}</span>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                      <div>
                        <p className="text-[11px] text-slate-500">Est. per person</p>
                        <p className="text-lg font-bold text-sky-500">{formatINR(budget.perPersonTotal)}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            deleteTrip(trip.id);
                            toast.info(`Deleted "${trip.title}"`);
                          }}
                          aria-label="Delete trip"
                        >
                          <Trash2 className="h-4 w-4 text-rose-500" />
                        </Button>
                        <Link href={`/trips/${trip.id}`}>
                          <Button size="sm">Open Trip</Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
