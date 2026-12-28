"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Car,
  Bike,
  TrainFront,
  Bus,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Users,
  Check,
  Loader2,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button, Card, Input, Label, Select, Textarea, Badge } from "@/components/ui";
import { PlaceSearchInput } from "@/components/map/PlaceSearchInput";
import { useApp } from "@/components/providers/AppProvider";
import { calculateMultiStopRoute } from "@/lib/api/routes";
import { DEFAULT_FUEL_PRICES_INR, VEHICLE_DEFAULTS, estimateTollsIndia } from "@/lib/calculations/fuel-calculator";
import { AVATAR_COLORS, uid } from "@/lib/utils";
import type {
  AccommodationPref,
  ComfortLevel,
  Destination,
  FoodPref,
  FuelType,
  TransportMode,
  Trip,
  TripMember,
  TripType,
  VehicleType,
} from "@/types";

type WizardStepId = "basic" | "transport" | "vehicle" | "budget" | "friends";

export default function NewTripWizardPage() {
  const router = useRouter();
  const { user, createTrip } = useApp();
  const [stepId, setStepId] = useState<WizardStepId>("basic");
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Basic
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [origin, setOrigin] = useState({
    name: "Belagavi, Karnataka",
    lat: 15.8497,
    lng: 74.4977,
  });
  const [stops, setStops] = useState<Omit<Destination, "id" | "tripId" | "orderIndex">[]>([
    {
      name: "Panaji, Goa",
      state: "Goa",
      country: "India",
      lat: 15.4909,
      lng: 73.8278,
      stayNights: 2,
      estimatedEntryFee: 0,
    },
  ]);
  const [startDate, setStartDate] = useState("2027-01-20");
  const [endDate, setEndDate] = useState("2027-01-22");
  const [travellersCount, setTravellersCount] = useState(5);
  const [tripType, setTripType] = useState<TripType>("friends");
  const [roundTrip, setRoundTrip] = useState(true);

  // Step 2: Transport
  const [transportMode, setTransportMode] = useState<TransportMode>("own_car");
  const [rentalCostPerDay, setRentalCostPerDay] = useState(2400);
  const [trainFarePerPerson, setTrainFarePerPerson] = useState(0);
  const [busFarePerPerson, setBusFarePerPerson] = useState(0);

  // Step 3: Vehicle
  const [vehicleType, setVehicleType] = useState<VehicleType>("hatchback");
  const [vehicleName, setVehicleName] = useState("Family Hatchback");
  const [fuelType, setFuelType] = useState<FuelType>("petrol");
  const [mileage, setMileage] = useState(18);
  const [tankCapacity, setTankCapacity] = useState(37);
  const [fuelPrice, setFuelPrice] = useState(DEFAULT_FUEL_PRICES_INR.petrol.price);

  // Step 4: Budget Preferences
  const [budgetPerPerson, setBudgetPerPerson] = useState(5500);
  const [accommodationPref, setAccommodationPref] = useState<AccommodationPref>("budget");
  const [foodPref, setFoodPref] = useState<FoodPref>("local");
  const [comfortLevel, setComfortLevel] = useState<ComfortLevel>("balanced");
  const [hotelPerNight, setHotelPerNight] = useState(2000);

  // Step 5: Friends
  const [friendName, setFriendName] = useState("");
  const [friendEmail, setFriendEmail] = useState("");
  const [invitedFriends, setInvitedFriends] = useState<{ name: string; email: string }[]>([]);

  const handleVehicleTypeChange = (v: VehicleType) => {
    setVehicleType(v);
    const def = VEHICLE_DEFAULTS[v];
    setMileage(def.mileage);
    setTankCapacity(def.tank);
    setFuelType(def.defaultFuel);
    setFuelPrice(DEFAULT_FUEL_PRICES_INR[def.defaultFuel].price);
  };

  const handleFuelTypeChange = (f: FuelType) => {
    setFuelType(f);
    setFuelPrice(DEFAULT_FUEL_PRICES_INR[f].price);
  };

  const moveStop = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= stops.length) return;
    const copy = [...stops];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setStops(copy);
  };

  const addFriend = () => {
    if (!friendName.trim()) return;
    setInvitedFriends((prev) => [
      ...prev,
      { name: friendName.trim(), email: friendEmail.trim() },
    ]);
    setFriendName("");
    setFriendEmail("");
  };

  const isRoadVehicle =
    transportMode === "own_car" ||
    transportMode === "rental_car" ||
    transportMode === "bike";

  const activeSteps: { id: WizardStepId; label: string }[] = [
    { id: "basic", label: "Basic Details" },
    { id: "transport", label: "Transportation" },
    ...(isRoadVehicle ? [{ id: "vehicle" as const, label: "Vehicle Info" }] : []),
    { id: "budget", label: "Budget Prefs" },
    { id: "friends", label: "Invite Friends" },
  ];

  const currentStepIndex = Math.max(
    0,
    activeSteps.findIndex((s) => s.id === stepId)
  );

  const handleCreate = async () => {
    if (stops.length === 0) {
      toast.error("Please add at least one destination stop.");
      setStepId("basic");
      return;
    }
    setSubmitting(true);
    try {
      const tripId = uid("trip");
      const finalTitle =
        title.trim() || `${origin.name.split(",")[0]} to ${stops[stops.length - 1].name.split(",")[0]}`;

      const waypoints = [
        { name: origin.name, lat: origin.lat, lng: origin.lng },
        ...stops.map((s) => ({ name: s.name, lat: s.lat, lng: s.lng })),
      ];

      const route = await calculateMultiStopRoute(waypoints, "driving");
      const effectiveKm = roundTrip ? route.distanceKm * 2 : route.distanceKm;
      const estimatedTolls = estimateTollsIndia(
        effectiveKm,
        transportMode === "bike" || vehicleType === "bike" || vehicleType === "scooter"
      );

      const destinations: Destination[] = stops.map((s, idx) => ({
        ...s,
        id: uid("dest"),
        tripId,
        orderIndex: idx,
      }));

      const ownerMember: TripMember = {
        id: uid("mem"),
        tripId,
        userId: user?.id,
        displayName: user?.fullName || "You (Organizer)",
        email: user?.email,
        role: "owner",
        status: "accepted",
        avatarColor: AVATAR_COLORS[0],
        joinedAt: new Date().toISOString(),
      };

      const friendMembers: TripMember[] = invitedFriends.map((f, i) => ({
        id: uid("mem"),
        tripId,
        displayName: f.name,
        email: f.email || undefined,
        role: "member",
        status: "accepted",
        avatarColor: AVATAR_COLORS[(i + 1) % AVATAR_COLORS.length],
        joinedAt: new Date().toISOString(),
      }));

      const foodScale =
        foodPref === "street" ? 0.7 : foodPref === "local" ? 1 : foodPref === "standard" ? 1.3 : foodPref === "fine_dining" ? 2.1 : 1.1;

      const newTrip: Trip = {
        id: tripId,
        ownerId: user?.id || "demo_user_arjun",
        title: finalTitle,
        description: description.trim() || undefined,
        originName: origin.name,
        originLat: origin.lat,
        originLng: origin.lng,
        startDate,
        endDate,
        travellersCount: Math.max(1, travellersCount),
        tripType,
        transportMode,
        budgetPerPerson,
        accommodationPref,
        foodPref,
        comfortLevel,
        fuelPricePerLitre: fuelPrice,
        tollEstimate: estimatedTolls,
        parkingEstimate: transportMode === "bike" ? 100 : 300,
        rentalCostPerDay,
        trainFarePerPerson,
        busFarePerPerson,
        foodBudgetBreakfast: Math.round(120 * foodScale),
        foodBudgetLunch: Math.round(240 * foodScale),
        foodBudgetDinner: Math.round(300 * foodScale),
        foodBudgetSnacks: Math.round(100 * foodScale),
        hotelPerNight,
        status: "planning",
        inviteCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
        isDemo: false,
        roundTrip,
        destinations,
        vehicle:
          transportMode === "own_car" || transportMode === "rental_car" || transportMode === "bike"
            ? {
                id: uid("veh"),
                tripId,
                name: vehicleName.trim() || VEHICLE_DEFAULTS[vehicleType].label,
                vehicleType,
                fuelType,
                mileageKmPerUnit: mileage,
                tankCapacityLitres: tankCapacity,
              }
            : undefined,
        members: [ownerMember, ...friendMembers],
        expenses: [],
        settlements: [],
        route,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      createTrip(newTrip);
      toast.success(`Trip "${finalTitle}" created with ${route.isEstimate ? "estimated" : "live OSRM"} route!`);
      router.push(`/trips/${tripId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create New Trip</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Configure destinations, transport, vehicle efficiency, and group budget in 5 quick steps.
          </p>
        </div>

        {/* Stepper */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {activeSteps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStepId(s.id)}
              className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium border transition cursor-pointer ${
                stepId === s.id
                  ? "bg-sky-500/15 border-sky-500/40 text-sky-600 dark:text-sky-400"
                  : idx < currentStepIndex
                  ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
                  : "border-[var(--border)] text-slate-500"
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-current/15 flex items-center justify-center text-[10px] font-bold">
                {idx < currentStepIndex ? <Check className="h-3 w-3" /> : idx + 1}
              </span>
              {s.label}
            </button>
          ))}
        </div>

        <Card className="p-6 space-y-5">
          {stepId === "basic" && (
            <>
              <h2 className="text-lg font-bold">Step 1: Basic Details & Stops</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Trip Name</Label>
                  <Input
                    placeholder="e.g., Belagavi to Goa New Year Road Trip"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Starting Location</Label>
                  <PlaceSearchInput
                    value={origin.name}
                    placeholder="Where are you starting from?"
                    onSelect={(p) => setOrigin({ name: p.name, lat: p.lat, lng: p.lng })}
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label>Add Multiple Destinations</Label>
                  <PlaceSearchInput
                    value=""
                    placeholder="Search & click to add a destination stop..."
                    onSelect={(p) => {
                      setStops((prev) => [
                        ...prev,
                        {
                          name: p.name,
                          state: p.state,
                          country: p.country,
                          lat: p.lat,
                          lng: p.lng,
                          stayNights: 1,
                          estimatedEntryFee: 0,
                        },
                      ]);
                      toast.success(`Added stop: ${p.name}`);
                    }}
                  />
                  <div className="space-y-2 pt-1">
                    {stops.map((s, idx) => (
                      <div
                        key={`${s.name}_${idx}`}
                        className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-slate-50/70 dark:bg-slate-900/60 px-3 py-2"
                      >
                        <span className="h-6 w-6 rounded-full bg-sky-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{s.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {s.lat.toFixed(3)}, {s.lng.toFixed(3)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => moveStop(idx, -1)}
                          className="p-1 text-slate-400 hover:text-sky-500 cursor-pointer"
                          title="Move up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveStop(idx, 1)}
                          className="p-1 text-slate-400 hover:text-sky-500 cursor-pointer"
                          title="Move down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setStops((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                          title="Remove stop"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Start Date</Label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>End Date</Label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Number of Travellers</Label>
                  <Input
                    type="number"
                    min={1}
                    max={50}
                    value={travellersCount}
                    onChange={(e) => setTravellersCount(Math.max(1, Number(e.target.value) || 1))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Trip Type</Label>
                  <Select value={tripType} onChange={(e) => setTripType(e.target.value as TripType)}>
                    <option value="friends">Friends Group</option>
                    <option value="family">Family Trip</option>
                    <option value="road_trip">Road Trip</option>
                    <option value="college">College / Student</option>
                    <option value="couple">Couple</option>
                    <option value="solo">Solo</option>
                    <option value="corporate">Corporate / Offsite</option>
                  </Select>
                </div>
                <div className="sm:col-span-2 flex items-center gap-2 pt-1">
                  <input
                    id="roundTrip"
                    type="checkbox"
                    checked={roundTrip}
                    onChange={(e) => setRoundTrip(e.target.checked)}
                    className="h-4 w-4 accent-sky-500"
                  />
                  <Label htmlFor="roundTrip" className="cursor-pointer">
                    Round trip (calculate fuel, tolls & fares for return journey too)
                  </Label>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Trip Notes (optional)</Label>
                  <Textarea
                    placeholder="Key highlights, timings, or special preferences..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          {stepId === "transport" && (
            <>
              <h2 className="text-lg font-bold">Step 2: Choose Transportation</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { id: "own_car", label: "Own Car", desc: "Fuel + tolls + parking", icon: Car },
                  { id: "rental_car", label: "Rental Car", desc: "Daily rent + fuel + tolls", icon: Car },
                  { id: "bike", label: "Bike / Scooter", desc: "Toll-exempt highway ride", icon: Bike },
                  { id: "train", label: "Train", desc: "Enter ticket fare manually", icon: TrainFront },
                  { id: "bus", label: "Bus / Coach", desc: "Volvo / state transport", icon: Bus },
                  { id: "other", label: "Other", desc: "Mixed / custom travel", icon: Sparkles },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = transportMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTransportMode(opt.id as TransportMode)}
                      className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                        active
                          ? "border-sky-500 bg-sky-500/12"
                          : "border-[var(--border)] hover:border-sky-500/40"
                      }`}
                    >
                      <Icon className={`h-5 w-5 mb-2 ${active ? "text-sky-500" : "text-slate-400"}`} />
                      <p className="font-semibold text-sm">{opt.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              {transportMode === "rental_car" && (
                <div className="space-y-1.5 max-w-xs">
                  <Label>Estimated Rental Rate (₹ / day)</Label>
                  <Input
                    type="number"
                    value={rentalCostPerDay}
                    onChange={(e) => setRentalCostPerDay(Number(e.target.value) || 0)}
                  />
                </div>
              )}
              {transportMode === "train" && (
                <div className="space-y-1.5 max-w-md rounded-xl border border-amber-500/25 bg-amber-500/10 p-4">
                  <Label>Manual Train Fare per Person (₹ one-way)</Label>
                  <Input
                    type="number"
                    placeholder="e.g., 420"
                    value={trainFarePerPerson || ""}
                    onChange={(e) => setTrainFarePerPerson(Number(e.target.value) || 0)}
                  />
                  <p className="text-[11px] text-amber-700 dark:text-amber-300">
                    Leave 0 to use a labelled baseline estimate until you verify fares on IRCTC.
                  </p>
                </div>
              )}
              {transportMode === "bus" && (
                <div className="space-y-1.5 max-w-md">
                  <Label>Manual Bus Fare per Person (₹ one-way)</Label>
                  <Input
                    type="number"
                    placeholder="e.g., 650"
                    value={busFarePerPerson || ""}
                    onChange={(e) => setBusFarePerPerson(Number(e.target.value) || 0)}
                  />
                </div>
              )}
            </>
          )}

          {stepId === "vehicle" && isRoadVehicle && (
            <>
              <h2 className="text-lg font-bold">Step 3: Vehicle Information</h2>
              <p className="text-xs text-slate-500">
                Used to compute exact fuel consumption and refuel stops. Applies even when comparing car/bike vs train later.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Vehicle Category</Label>
                  <Select
                    value={vehicleType}
                    onChange={(e) => handleVehicleTypeChange(e.target.value as VehicleType)}
                  >
                    {Object.entries(VEHICLE_DEFAULTS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Vehicle Name</Label>
                  <Input
                    value={vehicleName}
                    onChange={(e) => setVehicleName(e.target.value)}
                    placeholder="e.g., Maruti Swift"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Fuel Type</Label>
                  <Select value={fuelType} onChange={(e) => handleFuelTypeChange(e.target.value as FuelType)}>
                    <option value="petrol">Petrol</option>
                    <option value="diesel">Diesel</option>
                    <option value="cng">CNG</option>
                    <option value="electric">Electric (EV)</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>
                    Efficiency (km / {DEFAULT_FUEL_PRICES_INR[fuelType].unit})
                  </Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={mileage}
                    onChange={(e) => setMileage(Number(e.target.value) || 1)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>
                    Price per {DEFAULT_FUEL_PRICES_INR[fuelType].unit} (₹ estimate)
                  </Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={fuelPrice}
                    onChange={(e) => setFuelPrice(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Tank / Battery Capacity (optional)</Label>
                  <Input
                    type="number"
                    value={tankCapacity}
                    onChange={(e) => setTankCapacity(Number(e.target.value) || 0)}
                  />
                </div>
              </div>
            </>
          )}

          {stepId === "budget" && (
            <>
              <h2 className="text-lg font-bold">Step 4: Budget Preferences</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Target Budget per Person (₹)</Label>
                  <Input
                    type="number"
                    value={budgetPerPerson}
                    onChange={(e) => setBudgetPerPerson(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Estimated Hotel Rate / Night (₹)</Label>
                  <Input
                    type="number"
                    value={hotelPerNight}
                    onChange={(e) => setHotelPerNight(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Accommodation Preference</Label>
                  <Select
                    value={accommodationPref}
                    onChange={(e) => {
                      const val = e.target.value as AccommodationPref;
                      setAccommodationPref(val);
                      if (val === "hostel") setHotelPerNight(800);
                      else if (val === "budget") setHotelPerNight(1900);
                      else if (val === "mid_range") setHotelPerNight(3400);
                      else if (val === "luxury") setHotelPerNight(7500);
                      else setHotelPerNight(2300);
                    }}
                  >
                    <option value="hostel">Hostel / Backpacker Dorm</option>
                    <option value="budget">Budget Hotel / Lodge</option>
                    <option value="homestay">Homestay / Guesthouse</option>
                    <option value="mid_range">Mid-range Hotel</option>
                    <option value="luxury">Luxury Resort</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Food Preference</Label>
                  <Select value={foodPref} onChange={(e) => setFoodPref(e.target.value as FoodPref)}>
                    <option value="street">Budget / Street Food</option>
                    <option value="local">Local Eateries & Thalis</option>
                    <option value="standard">Standard Restaurants</option>
                    <option value="mixed">Mixed</option>
                    <option value="fine_dining">Fine Dining & Cafes</option>
                  </Select>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Comfort Level</Label>
                  <Select
                    value={comfortLevel}
                    onChange={(e) => setComfortLevel(e.target.value as ComfortLevel)}
                  >
                    <option value="saver">Saver (minimum cost)</option>
                    <option value="balanced">Balanced (best value)</option>
                    <option value="comfort">Comfort</option>
                    <option value="premium">Premium</option>
                  </Select>
                </div>
              </div>
            </>
          )}

          {stepId === "friends" && (
            <>
              <h2 className="text-lg font-bold">Step 5: Invite Friends</h2>
              <p className="text-xs text-slate-500">
                Add group members now so expenses can be split immediately. You can also share an invite link later.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  placeholder="Friend's name (e.g., Rohan)"
                  value={friendName}
                  onChange={(e) => setFriendName(e.target.value)}
                />
                <Input
                  placeholder="Email (optional)"
                  value={friendEmail}
                  onChange={(e) => setFriendEmail(e.target.value)}
                />
                <Button type="button" variant="secondary" onClick={addFriend}>
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-xl bg-sky-500/10 border border-sky-500/20 px-3 py-2.5 text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <Users className="h-4 w-4 text-sky-500" />
                    {user?.fullName || "You"} (Organizer)
                  </span>
                  <Badge>Owner</Badge>
                </div>
                {invitedFriends.map((f, idx) => (
                  <div
                    key={`${f.name}_${idx}`}
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] px-3 py-2.5 text-sm"
                  >
                    <span>
                      <strong>{f.name}</strong> {f.email && <span className="text-xs text-slate-500">({f.email})</span>}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInvitedFriends((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-rose-500 hover:underline text-xs cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Footer Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
            <Button
              variant="outline"
              disabled={currentStepIndex === 0}
              onClick={() => {
                const prev = activeSteps[Math.max(0, currentStepIndex - 1)];
                if (prev) setStepId(prev.id);
              }}
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            {currentStepIndex < activeSteps.length - 1 ? (
              <Button
                onClick={() => {
                  const next = activeSteps[Math.min(activeSteps.length - 1, currentStepIndex + 1)];
                  if (next) setStepId(next.id);
                }}
              >
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={handleCreate} disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Calculating Route...
                  </>
                ) : (
                  <>
                    Create Trip & Calculate Route <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
