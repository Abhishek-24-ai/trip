"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Calendar,
  MapPin,
  Plus,
  ReceiptIndianRupee,
  Sparkles,
  Users,
  Wallet,
  Check,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { Badge, Button, Card, DataBadge, EmptyState } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import { calculateTripBudget } from "@/lib/calculations/trip-budget";
import { formatDateRange, formatINR, formatKm } from "@/lib/utils";

export default function DashboardPage() {
  const { user, trips, savedPlaces, invitations, respondInvitation, isDemoMode } = useApp();

  const allExpenses = trips.flatMap((t) =>
    t.expenses.map((e) => ({ ...e, tripTitle: t.title }))
  );
  const totalLoggedSpend = allExpenses.reduce((s, e) => s + e.amount, 0);
  const pendingInvites = invitations.filter((i) => i.status === "pending");

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-gradient-to-r from-sky-500/12 via-cyan-500/8 to-indigo-500/12 p-6">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">
                Welcome back, {user?.fullName?.split(" ")[0] || "Traveller"}
              </h1>
              {isDemoMode && <DataBadge source="demo" />}
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Manage upcoming trips, compare route budgets in INR (₹), and settle friend expenses.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/assistant">
              <Button variant="outline">
                <Sparkles className="h-4 w-4 text-sky-500" />
                Ask TripMate AI
              </Button>
            </Link>
            <Link href="/trips/new">
              <Button>
                <Plus className="h-4 w-4" />
                Create New Trip
              </Button>
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Trips Created", value: trips.length, icon: MapPin, accent: "text-sky-500 bg-sky-500/12" },
            { label: "Logged Group Spend", value: formatINR(totalLoggedSpend), icon: Wallet, accent: "text-emerald-500 bg-emerald-500/12" },
            { label: "Pending Invitations", value: pendingInvites.length, icon: Users, accent: "text-amber-500 bg-amber-500/12" },
            { label: "Saved Places", value: savedPlaces.length, icon: Bookmark, accent: "text-violet-500 bg-violet-500/12" },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
                  <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${stat.accent}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-2 text-2xl font-bold tracking-tight">{stat.value}</p>
              </Card>
            );
          })}
        </div>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Upcoming Trips */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Upcoming Trips</h2>
              <Link href="/trips" className="text-xs font-medium text-sky-500 hover:underline">
                View all →
              </Link>
            </div>

            {trips.length === 0 ? (
              <EmptyState
                icon={<MapPin className="h-6 w-6" />}
                title="No trips yet"
                description="Create your first group trip to unlock route maps, fuel math, and expense splitting."
                action={
                  <Link href="/trips/new">
                    <Button>Create New Trip</Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {trips.map((trip) => {
                  const budget = calculateTripBudget(trip);
                  return (
                    <Link key={trip.id} href={`/trips/${trip.id}`} className="group">
                      <Card className="overflow-hidden h-full flex flex-col hover:border-sky-500/50 transition">
                        <div className="h-32 bg-gradient-to-br from-slate-900 via-sky-950 to-indigo-950 relative overflow-hidden">
                          {trip.coverImage && (
                            <img
                              src={trip.coverImage}
                              alt={trip.title}
                              className="h-full w-full object-cover opacity-75 group-hover:scale-105 transition duration-300"
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
                          <div className="absolute top-3 right-3 flex gap-1.5">
                            {trip.isDemo && <DataBadge source="demo" />}
                          </div>
                          <div className="absolute bottom-3 left-3 right-3">
                            <h3 className="font-bold text-white truncate">{trip.title}</h3>
                            <p className="text-xs text-slate-200 flex items-center gap-1 mt-0.5">
                              <Calendar className="h-3 w-3" />
                              {formatDateRange(trip.startDate, trip.endDate)}
                            </p>
                          </div>
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                            <span>{trip.travellersCount} travellers</span>
                            <span>{formatKm(trip.route?.distanceKm || 0)} one-way</span>
                            <Badge variant="neutral" className="capitalize">
                              {trip.transportMode.replace("_", " ")}
                            </Badge>
                          </div>
                          <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between">
                            <div>
                              <p className="text-[11px] text-slate-500">Est. / person</p>
                              <p className="text-base font-bold text-sky-500">
                                {formatINR(budget.perPersonTotal)}
                              </p>
                            </div>
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-500 group-hover:translate-x-0.5 transition">
                              Open <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Recent Expenses */}
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold">Recent Group Expenses</h2>
                <Link href="/expenses" className="text-xs text-sky-500 hover:underline">
                  Manage splits →
                </Link>
              </div>
              {allExpenses.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">No expenses logged yet.</p>
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {allExpenses.slice(0, 5).map((exp) => (
                    <div key={exp.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-xl bg-sky-500/12 text-sky-500 flex items-center justify-center shrink-0">
                          <ReceiptIndianRupee className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{exp.title}</p>
                          <p className="text-xs text-slate-500 truncate">{exp.tripTitle} · {exp.expenseDate}</p>
                        </div>
                      </div>
                      <p className="text-sm font-bold shrink-0">{formatINR(exp.amount)}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Right Rail: Invitations & Saved Places */}
          <div className="lg:col-span-4 space-y-5">
            <Card className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold">Group Invitations</h2>
                <Badge>{pendingInvites.length} pending</Badge>
              </div>
              {invitations.length === 0 ? (
                <p className="text-xs text-slate-500">No invitations right now.</p>
              ) : (
                <div className="space-y-3">
                  {invitations.map((inv) => (
                    <div
                      key={inv.id}
                      className="rounded-xl border border-[var(--border)] p-3 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold">{inv.tripTitle}</p>
                          <p className="text-xs text-slate-500">Invited by {inv.invitedByName}</p>
                        </div>
                        <Badge
                          variant={
                            inv.status === "accepted"
                              ? "live"
                              : inv.status === "declined"
                              ? "danger"
                              : "estimated"
                          }
                          className="capitalize"
                        >
                          {inv.status}
                        </Badge>
                      </div>
                      {inv.status === "pending" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="flex-1"
                            onClick={() => {
                              respondInvitation(inv.id, true);
                              toast.success(`Accepted invite to ${inv.tripTitle}`);
                            }}
                          >
                            <Check className="h-3.5 w-3.5" /> Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={() => {
                              respondInvitation(inv.id, false);
                              toast.info(`Declined invite to ${inv.tripTitle}`);
                            }}
                          >
                            <X className="h-3.5 w-3.5" /> Decline
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold">Saved Places</h2>
                <Link href="/saved" className="text-xs text-sky-500 hover:underline">
                  View all →
                </Link>
              </div>
              {savedPlaces.length === 0 ? (
                <p className="text-xs text-slate-500">Bookmark hotels, stops, or cafes while exploring.</p>
              ) : (
                <div className="space-y-2.5">
                  {savedPlaces.slice(0, 4).map((sp) => (
                    <div
                      key={sp.id}
                      className="flex items-center justify-between rounded-xl bg-slate-100/70 dark:bg-slate-900/60 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{sp.name}</p>
                        <p className="text-[11px] text-slate-500 capitalize">
                          {sp.category} · {sp.address || "India"}
                        </p>
                      </div>
                      {sp.isDemo && <Badge variant="demo">Demo</Badge>}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
