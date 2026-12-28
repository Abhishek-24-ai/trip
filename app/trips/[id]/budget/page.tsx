"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { toast } from "sonner";
import { Fuel, MapPin, Save, TrainFront, UtensilsCrossed } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { TripSubNav } from "@/components/trip/TripSubNav";
import { Badge, Button, Card, DataBadge, EmptyState, Input, Label } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import { calculateTripBudget } from "@/lib/calculations/trip-budget";
import { calculateFuelExpense } from "@/lib/calculations/fuel-calculator";
import { compareTransportModes } from "@/lib/calculations/transport-comparison";
import { formatDuration, formatINR, formatKm, getTripDays } from "@/lib/utils";

export default function TripBudgetPage() {
  const { id } = useParams<{ id: string }>();
  const { getTripById, updateTrip } = useApp();
  const trip = getTripById(id);

  const [trainResultMsg, setTrainResultMsg] = useState<string | null>(null);
  const [checkingTrain, setCheckingTrain] = useState(false);

  if (!trip) {
    return (
      <AppShell>
        <EmptyState
          icon={<MapPin className="h-6 w-6" />}
          title="Trip not found"
          description="Could not load budget engine for this trip."
          action={<Link href="/trips"><Button>Back to Trips</Button></Link>}
        />
      </AppShell>
    );
  }

  const days = getTripDays(trip.startDate, trip.endDate);
  const oneWayKm = trip.route?.distanceKm || 150;
  const mileage = trip.vehicle?.mileageKmPerUnit ?? 15;
  const isRoadVehicle =
    trip.transportMode === "own_car" ||
    trip.transportMode === "rental_car" ||
    trip.transportMode === "bike";

  const budget = calculateTripBudget(trip, oneWayKm);
  const fuelCalc = calculateFuelExpense({
    distanceKm: oneWayKm,
    mileageKmPerUnit: mileage,
    fuelPricePerUnit: trip.fuelPricePerLitre,
    roundTrip: trip.roundTrip ?? true,
    tolls: trip.tollEstimate,
    parking: trip.parkingEstimate,
    travellersCount: trip.travellersCount,
    tankCapacity: trip.vehicle?.tankCapacityLitres,
  });

  const comparisons = compareTransportModes({
    distanceKm: oneWayKm,
    roundTrip: trip.roundTrip ?? true,
    days,
    travellers: trip.travellersCount,
    carMileage: mileage,
    bikeMileage: 38,
    fuelPrice: trip.fuelPricePerLitre,
    rentalPerDay: trip.rentalCostPerDay || 2200,
    manualTrainFarePerPerson: trip.trainFarePerPerson || undefined,
    manualBusFarePerPerson: trip.busFarePerPerson || undefined,
    parkingEstimate: trip.parkingEstimate,
    tollEstimate: trip.tollEstimate,
  });

  const barData = comparisons.map((c) => ({
    name: c.label.split(" ")[0],
    perPerson: c.costPerPerson,
    total: c.totalCost,
  }));

  const checkTrainProvider = async () => {
    setCheckingTrain(true);
    try {
      const from = trip.originName.split(",")[0];
      const to = (trip.destinations[trip.destinations.length - 1]?.name || "").split(",")[0];
      const res = await fetch(
        `/api/trains?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${trip.startDate}`
      );
      const data = await res.json();
      setTrainResultMsg(data.message);
    } catch {
      setTrainResultMsg("Could not reach railway API route.");
    } finally {
      setCheckingTrain(false);
    }
  };

  return (
    <AppShell>
      <TripSubNav trip={trip} />

      <div className="space-y-6">
        {/* Summary Hero */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs text-slate-500">Grand Total Estimate</p>
            <p className="text-2xl font-bold mt-1">{formatINR(budget.grandTotal)}</p>
            <div className="mt-1"><DataBadge source="estimated" /></div>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500">Per Person Estimate</p>
            <p className="text-2xl font-bold mt-1 text-sky-500">{formatINR(budget.perPersonTotal)}</p>
            <p className="text-[11px] mt-1">
              <span
                className={
                  budget.status === "under"
                    ? "text-emerald-500"
                    : budget.status === "over"
                    ? "text-rose-500"
                    : "text-amber-500"
                }
              >
                {budget.status === "under"
                  ? `${formatINR(budget.variancePerPerson)} under target`
                  : budget.status === "over"
                  ? `${formatINR(Math.abs(budget.variancePerPerson))} over target`
                  : "On track with target"}
              </span>
            </p>
          </Card>
          {isRoadVehicle ? (
            <>
              <Card className="p-4">
                <p className="text-xs text-slate-500">Fuel Needed ({trip.roundTrip ? "Round" : "1-Way"})</p>
                <p className="text-2xl font-bold mt-1 text-amber-500">{fuelCalc.unitsRequired} L</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {formatINR(fuelCalc.fuelCost)} · ~{fuelCalc.estimatedRefuelStops} refuel stop(s)
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-slate-500">Cost per km (Fuel + Toll)</p>
                <p className="text-2xl font-bold mt-1">₹{fuelCalc.costPerKm.toFixed(2)}/km</p>
                <p className="text-[11px] text-slate-500 mt-1">{formatKm(fuelCalc.effectiveDistanceKm)} total</p>
              </Card>
            </>
          ) : (
            <>
              <Card className="p-4">
                <p className="text-xs text-slate-500 capitalize">
                  {trip.transportMode} Transport Total
                </p>
                <p className="text-2xl font-bold mt-1 text-amber-500">{formatINR(budget.transportTotal)}</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {formatINR(Math.round(budget.transportTotal / Math.max(1, trip.travellersCount)))} / person
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-slate-500">Journey Distance ({trip.roundTrip ? "Round" : "1-Way"})</p>
                <p className="text-2xl font-bold mt-1">{formatKm(fuelCalc.effectiveDistanceKm)}</p>
                <p className="text-[11px] text-slate-500 mt-1">Fuel inputs hidden for {trip.transportMode}</p>
              </Card>
            </>
          )}
        </div>

        {/* Adjustable Assumptions + Pie Chart */}
        <div className="grid lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Fuel className="h-4.5 w-4.5 text-sky-500" />
                Live Cost Assumptions
              </h2>
              <Badge variant="estimated">Instant Recalculation</Badge>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label>Travellers</Label>
                <Input
                  type="number"
                  min={1}
                  value={trip.travellersCount}
                  onChange={(e) =>
                    updateTrip(trip.id, { travellersCount: Math.max(1, Number(e.target.value) || 1) })
                  }
                />
              </div>
              {isRoadVehicle && (
                <>
                  <div className="space-y-1">
                    <Label>Number of Vehicles</Label>
                    <Input
                      type="number"
                      min={1}
                      max={10}
                      value={
                        trip.vehiclesCount ??
                        (trip.transportMode === "bike"
                          ? Math.ceil(trip.travellersCount / 2)
                          : 1)
                      }
                      onChange={(e) =>
                        updateTrip(trip.id, {
                          vehiclesCount: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Vehicle Mileage (km/L)</Label>
                    <Input
                      type="number"
                      step="0.5"
                      value={mileage}
                      onChange={(e) =>
                        updateTrip(trip.id, {
                          vehicle: {
                            ...(trip.vehicle || {
                              id: "veh_def",
                              name: "Vehicle",
                              vehicleType: "hatchback",
                              fuelType: "petrol",
                              mileageKmPerUnit: 15,
                            }),
                            mileageKmPerUnit: Math.max(1, Number(e.target.value) || 1),
                          },
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Fuel Price (₹/L est.)</Label>
                    <Input
                      type="number"
                      step="0.5"
                      value={trip.fuelPricePerLitre}
                      onChange={(e) =>
                        updateTrip(trip.id, { fuelPricePerLitre: Math.max(0, Number(e.target.value) || 0) })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Tolls Estimate (₹)</Label>
                    <Input
                      type="number"
                      value={trip.tollEstimate}
                      onChange={(e) =>
                        updateTrip(trip.id, { tollEstimate: Math.max(0, Number(e.target.value) || 0) })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Parking & Extras (₹)</Label>
                    <Input
                      type="number"
                      value={trip.parkingEstimate}
                      onChange={(e) =>
                        updateTrip(trip.id, { parkingEstimate: Math.max(0, Number(e.target.value) || 0) })
                      }
                    />
                  </div>
                </>
              )}
              <div className="space-y-1">
                <Label>Hotel / Night / Room (₹)</Label>
                <Input
                  type="number"
                  value={trip.hotelPerNight}
                  onChange={(e) =>
                    updateTrip(trip.id, { hotelPerNight: Math.max(0, Number(e.target.value) || 0) })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Train Fare / Person (manual)</Label>
                <Input
                  type="number"
                  placeholder="Optional verified ₹"
                  value={trip.trainFarePerPerson || ""}
                  onChange={(e) =>
                    updateTrip(trip.id, { trainFarePerPerson: Math.max(0, Number(e.target.value) || 0) })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Bus Fare / Person (manual)</Label>
                <Input
                  type="number"
                  placeholder="Optional verified ₹"
                  value={trip.busFarePerPerson || ""}
                  onChange={(e) =>
                    updateTrip(trip.id, { busFarePerPerson: Math.max(0, Number(e.target.value) || 0) })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Target Budget / Person (₹)</Label>
                <Input
                  type="number"
                  value={trip.budgetPerPerson}
                  onChange={(e) =>
                    updateTrip(trip.id, { budgetPerPerson: Math.max(0, Number(e.target.value) || 0) })
                  }
                />
              </div>
            </div>

            {/* Food Budgeter */}
            <div className="pt-3 border-t border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <UtensilsCrossed className="h-4 w-4 text-amber-500" />
                  Daily Food Budget per Person ({formatINR(budget.dailyFoodPerPerson)}/day)
                </h3>
                <span className="text-xs text-slate-500">Total: {formatINR(budget.foodTotal)}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Breakfast (₹)", key: "foodBudgetBreakfast" as const, val: trip.foodBudgetBreakfast },
                  { label: "Lunch (₹)", key: "foodBudgetLunch" as const, val: trip.foodBudgetLunch },
                  { label: "Dinner (₹)", key: "foodBudgetDinner" as const, val: trip.foodBudgetDinner },
                  { label: "Snacks (₹)", key: "foodBudgetSnacks" as const, val: trip.foodBudgetSnacks },
                ].map((m) => (
                  <div key={m.key} className="space-y-1">
                    <Label>{m.label}</Label>
                    <Input
                      type="number"
                      value={m.val}
                      onChange={(e) =>
                        updateTrip(trip.id, { [m.key]: Math.max(0, Number(e.target.value) || 0) })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Live Railway Check */}
            <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
              <Button size="sm" variant="outline" onClick={checkTrainProvider} disabled={checkingTrain}>
                <TrainFront className="h-3.5 w-3.5" />
                {checkingTrain ? "Checking provider..." : "Check Live Railway Provider"}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => toast.success("All budget assumptions are auto-saved!")}
              >
                <Save className="h-3.5 w-3.5" /> Auto-Saved
              </Button>
            </div>
            {trainResultMsg && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                {trainResultMsg}
              </div>
            )}
          </Card>

          {/* Breakdown Chart */}
          <Card className="lg:col-span-5 p-5 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-bold mb-1">Trip Budget Breakdown</h2>
              <p className="text-xs text-slate-500 mb-3">
                {days} days · {budget.nights} nights · {budget.roomsRequired} room/bed unit(s)
              </p>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={budget.chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={86}
                      paddingAngle={3}
                    >
                      {budget.chartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number) => formatINR(val)}
                      contentStyle={{ borderRadius: 12, fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-2 text-xs pt-2 border-t border-[var(--border)]">
              {budget.chartData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />
                    {item.name}
                  </span>
                  <span className="font-semibold">{formatINR(item.value)}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Transport Comparison */}
        <Card className="p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">Transport Mode Comparison</h2>
              <p className="text-xs text-slate-500">
                Comparing Own Car, Rental Car, Bike, Train & Bus for {trip.travellersCount} travellers ({formatKm(fuelCalc.effectiveDistanceKm)}).
              </p>
            </div>
            <DataBadge source="estimated" />
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `₹${v}`} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v: number) => formatINR(v)}
                  contentStyle={{ borderRadius: 12, fontSize: 12 }}
                />
                <Bar dataKey="perPerson" name="Cost / Person" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-3">
            {comparisons.map((opt) => {
              const selected = trip.transportMode === opt.mode;
              return (
                <div
                  key={opt.mode}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition ${
                    selected
                      ? "border-sky-500 bg-sky-500/[0.08]"
                      : "border-[var(--border)] hover:border-sky-500/40"
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-bold text-sm">{opt.label}</p>
                      <DataBadge source={opt.priceSource} />
                    </div>
                    <p className="text-[11px] text-slate-500">{opt.subtitle}</p>
                    <div className="pt-2">
                      <p className="text-xl font-bold text-sky-500">{formatINR(opt.costPerPerson)}</p>
                      <p className="text-[11px] text-slate-500">per person · {formatINR(opt.totalCost)} total</p>
                    </div>
                    <p className="text-[11px] text-slate-500">Duration: ~{formatDuration(opt.durationMinutes)}</p>
                  </div>
                  <Button
                    size="sm"
                    variant={selected ? "default" : "outline"}
                    className="w-full"
                    onClick={() => {
                      updateTrip(trip.id, { transportMode: opt.mode });
                      toast.success(`Switched trip transport to ${opt.label}`);
                    }}
                  >
                    {selected ? "Selected" : "Choose Mode"}
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
