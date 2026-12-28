"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CloudSun,
  MapPin,
  Calculator,
  ReceiptIndianRupee,
  Users,
  Navigation,
  Sparkles,
  ArrowRight,
  Clock,
  Pencil,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { TripSubNav } from "@/components/trip/TripSubNav";
import { Badge, Button, Card, DataBadge, EmptyState, Input, Label, Select, Textarea } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import { calculateTripBudget } from "@/lib/calculations/trip-budget";
import { formatDuration, formatINR, formatKm, getTripDays } from "@/lib/utils";
import type { TripStatus, WeatherSummary } from "@/types";

export default function TripOverviewPage() {
  const { id } = useParams<{ id: string }>();
  const { getTripById, updateTrip } = useApp();
  const trip = getTripById(id);
  const [weather, setWeather] = useState<WeatherSummary | null>(null);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const [editStatus, setEditStatus] = useState<TripStatus>("planning");
  const [editDesc, setEditDesc] = useState("");
  const [editRoundTrip, setEditRoundTrip] = useState(true);

  useEffect(() => {
    if (!trip?.destinations?.[0]) return;
    const dest = trip.destinations[0];
    fetch(`/api/weather?lat=${dest.lat}&lng=${dest.lng}&name=${encodeURIComponent(dest.name)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.weather) setWeather(d.weather);
      })
      .catch(() => {});
  }, [trip]);

  if (!trip) {
    return (
      <AppShell>
        <EmptyState
          icon={<MapPin className="h-6 w-6" />}
          title="Trip not found"
          description="This trip may have been deleted or does not exist in your workspace."
          action={
            <Link href="/trips">
              <Button>Back to My Trips</Button>
            </Link>
          }
        />
      </AppShell>
    );
  }

  const budget = calculateTripBudget(trip);
  const days = getTripDays(trip.startDate, trip.endDate);
  const loggedSpend = trip.expenses.reduce((s, e) => s + e.amount, 0);

  const openEdit = () => {
    setEditTitle(trip.title);
    setEditStart(trip.startDate);
    setEditEnd(trip.endDate);
    setEditStatus(trip.status);
    setEditDesc(trip.description || "");
    setEditRoundTrip(trip.roundTrip ?? true);
    setEditing(true);
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      toast.error("Trip title cannot be empty.");
      return;
    }
    updateTrip(trip.id, {
      title: editTitle.trim(),
      startDate: editStart,
      endDate: editEnd,
      status: editStatus,
      description: editDesc.trim() || undefined,
      roundTrip: editRoundTrip,
    });
    setEditing(false);
    toast.success("Trip details updated!");
  };

  return (
    <AppShell>
      <TripSubNav trip={trip} />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
            {trip.description || "Plan stops, adjust budgets, and collaborate with your travel group."}
          </p>
          <Button size="sm" variant="outline" onClick={editing ? () => setEditing(false) : openEdit}>
            {editing ? <><X className="h-3.5 w-3.5" /> Cancel</> : <><Pencil className="h-3.5 w-3.5" /> Edit Trip Details</>}
          </Button>
        </div>

        {editing && (
          <Card className="p-5">
            <form onSubmit={saveEdit} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1 sm:col-span-2">
                <Label>Trip Title</Label>
                <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Start Date</Label>
                <Input type="date" value={editStart} onChange={(e) => setEditStart(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>End Date</Label>
                <Input type="date" value={editEnd} onChange={(e) => setEditEnd(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Status</Label>
                <Select value={editStatus} onChange={(e) => setEditStatus(e.target.value as TripStatus)}>
                  <option value="draft">Draft</option>
                  <option value="planning">Planning</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                </Select>
              </div>
              <div className="flex items-center gap-2 pt-5">
                <input
                  id="editRoundTrip"
                  type="checkbox"
                  checked={editRoundTrip}
                  onChange={(e) => setEditRoundTrip(e.target.checked)}
                  className="h-4 w-4 accent-sky-500"
                />
                <Label htmlFor="editRoundTrip" className="cursor-pointer">Round Trip</Label>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Notes / Description</Label>
                <Textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="min-h-[42px]" />
              </div>
              <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                <Button type="submit" size="sm">
                  <Save className="h-3.5 w-3.5" /> Save Changes
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs text-slate-500">Est. Total Budget</p>
            <p className="text-2xl font-bold mt-1">{formatINR(budget.grandTotal)}</p>
            <div className="mt-1"><DataBadge source="estimated" /></div>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500">Per Person Share</p>
            <p className="text-2xl font-bold mt-1 text-sky-500">{formatINR(budget.perPersonTotal)}</p>
            <p className="text-[11px] text-slate-500 mt-1">Target: {formatINR(trip.budgetPerPerson)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500">Route Distance ({trip.roundTrip ? "Round" : "1-Way"})</p>
            <p className="text-2xl font-bold mt-1">{formatKm(budget.effectiveDistanceKm)}</p>
            <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
              <Clock className="h-3 w-3" /> ~{formatDuration((trip.route?.durationMinutes || 0) * (trip.roundTrip ? 2 : 1))}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500">Logged Group Spend</p>
            <p className="text-2xl font-bold mt-1 text-emerald-500">{formatINR(loggedSpend)}</p>
            <p className="text-[11px] text-slate-500 mt-1">{trip.expenses.length} recorded expenses</p>
          </Card>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Route Legs & Stops */}
          <Card className="lg:col-span-7 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Planned Route & Stops</h2>
              <Link href={`/trips/${trip.id}/map`}>
                <Button size="sm" variant="outline">
                  <Navigation className="h-3.5 w-3.5" /> Open Interactive Map
                </Button>
              </Link>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 p-3">
                <div className="h-8 w-8 rounded-full bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-bold flex items-center justify-center">
                  S
                </div>
                <div>
                  <p className="font-semibold text-sm">{trip.originName}</p>
                  <p className="text-xs text-slate-500">Starting point · {trip.startDate}</p>
                </div>
              </div>

              {trip.destinations.map((dest, idx) => (
                <div key={dest.id} className="flex items-start gap-3 rounded-xl border border-[var(--border)] p-3">
                  <div className="h-8 w-8 rounded-full bg-sky-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-sm">{dest.name}</p>
                      <Badge variant="neutral">
                        {dest.stayNights > 0 ? `${dest.stayNights} night${dest.stayNights > 1 ? "s" : ""}` : "Day stop"}
                      </Badge>
                    </div>
                    {dest.notes && <p className="text-xs text-slate-500 mt-1">{dest.notes}</p>}
                    {trip.route?.legs?.[idx] && (
                      <p className="text-[11px] text-sky-500 mt-1">
                        Leg: {formatKm(trip.route.legs[idx].distanceKm)} · ~{formatDuration(trip.route.legs[idx].durationMinutes)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Right Rail: Weather & Quick Modules */}
          <div className="lg:col-span-5 space-y-4">
            <Card className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <CloudSun className="h-4.5 w-4.5 text-amber-500" />
                  Live Weather
                </h2>
                {weather ? <DataBadge source="live" /> : <Badge variant="neutral">Open-Meteo</Badge>}
              </div>
              {weather ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold">{weather.temperatureC}°C</p>
                    <p className="text-xs text-slate-500">
                      {weather.location} · {weather.condition}
                    </p>
                  </div>
                  <div className="text-right text-xs text-slate-500 space-y-1">
                    <p>Feels like {weather.feelsLikeC}°C</p>
                    <p>Humidity {weather.humidity}%</p>
                    <p>Wind {weather.windKmh} km/h</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">Fetching live conditions from Open-Meteo...</p>
              )}
            </Card>

            <Card className="p-5 space-y-2.5">
              <h2 className="text-base font-bold mb-2">Trip Modules ({days} days)</h2>
              {[
                { href: `/trips/${trip.id}/budget`, label: "Cost Calculator & Transport Comparison", icon: Calculator, color: "text-sky-500" },
                { href: `/trips/${trip.id}/map`, label: "Map, Fuel Finder & Opt-in GPS", icon: Navigation, color: "text-cyan-500" },
                { href: `/trips/${trip.id}/expenses`, label: "Group Expenses & Debt Settlement", icon: ReceiptIndianRupee, color: "text-emerald-500" },
                { href: `/trips/${trip.id}/members`, label: "Manage Members & Share Invite", icon: Users, color: "text-violet-500" },
                { href: `/assistant?tripId=${trip.id}`, label: "Ask TripMate AI About This Trip", icon: Sparkles, color: "text-amber-500" },
              ].map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-sm hover:border-sky-500/40 hover:bg-sky-500/[0.04] transition"
                  >
                    <span className="flex items-center gap-2.5 font-medium">
                      <Icon className={`h-4 w-4 ${link.color}`} />
                      {link.label}
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </Link>
                );
              })}
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
