import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  AppNotification,
  Expense,
  LocationUpdate,
  SavedPlace,
  Settlement,
  Trip,
  TripInvitation,
  UserProfile,
} from "@/types";
import { AVATAR_COLORS } from "@/lib/utils";

/**
 * Loads the authenticated user's profile from `public.profiles`.
 */
export async function fetchSupabaseProfile(
  supabase: SupabaseClient,
  userId: string
): Promise<Partial<UserProfile> | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) return null;
  return {
    id: data.id,
    email: data.email,
    fullName: data.full_name,
    avatarUrl: data.avatar_url ?? undefined,
    phone: data.phone ?? undefined,
    homeCity: data.home_city ?? "Belagavi, Karnataka",
    preferredLanguage: (data.preferred_language as UserProfile["preferredLanguage"]) || "en",
    preferredTransport: (data.preferred_transport as UserProfile["preferredTransport"]) || "own_car",
    preferredComfort: (data.preferred_comfort as UserProfile["preferredComfort"]) || "balanced",
    dietaryPreference: data.dietary_preference ?? "Any",
    isDemo: false,
  };
}

export async function updateSupabaseProfile(
  supabase: SupabaseClient,
  userId: string,
  patch: Partial<UserProfile>
) {
  await supabase
    .from("profiles")
    .update({
      full_name: patch.fullName,
      phone: patch.phone,
      home_city: patch.homeCity,
      preferred_language: patch.preferredLanguage,
      preferred_transport: patch.preferredTransport,
      preferred_comfort: patch.preferredComfort,
      dietary_preference: patch.dietaryPreference,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);
}

/**
 * Hydrates all authorized trips for the current user from Supabase PostgreSQL.
 */
export async function fetchSupabaseTrips(supabase: SupabaseClient): Promise<Trip[]> {
  const { data: tripsRows, error } = await supabase
    .from("trips")
    .select(
      `
      *,
      destinations (*),
      trip_members (*),
      vehicles (*),
      trip_routes (*),
      expenses (*, expense_participants (*)),
      settlements (*)
    `
    )
    .order("created_at", { ascending: false });

  if (error || !tripsRows) return [];

  return tripsRows.map((row: Record<string, unknown>) => {
    const dests = Array.isArray(row.destinations) ? row.destinations : [];
    const members = Array.isArray(row.trip_members) ? row.trip_members : [];
    const vehicles = Array.isArray(row.vehicles) ? row.vehicles : [];
    const routes = Array.isArray(row.trip_routes) ? row.trip_routes : [];
    const expenses = Array.isArray(row.expenses) ? row.expenses : [];
    const settlements = Array.isArray(row.settlements) ? row.settlements : [];

    const primaryVeh = vehicles[0] as Record<string, unknown> | undefined;
    const primaryRoute = routes[0] as Record<string, unknown> | undefined;

    return {
      id: String(row.id),
      ownerId: String(row.owner_id),
      title: String(row.title),
      description: row.description ? String(row.description) : undefined,
      originName: String(row.origin_name),
      originLat: Number(row.origin_lat),
      originLng: Number(row.origin_lng),
      startDate: String(row.start_date),
      endDate: String(row.end_date),
      travellersCount: Number(row.travellers_count || 1),
      tripType: row.trip_type as Trip["tripType"],
      transportMode: row.transport_mode as Trip["transportMode"],
      budgetPerPerson: Number(row.budget_per_person || 0),
      accommodationPref: row.accommodation_pref as Trip["accommodationPref"],
      foodPref: row.food_pref as Trip["foodPref"],
      comfortLevel: row.comfort_level as Trip["comfortLevel"],
      fuelPricePerLitre: Number(row.fuel_price_per_litre || 103.5),
      tollEstimate: Number(row.toll_estimate || 0),
      parkingEstimate: Number(row.parking_estimate || 0),
      rentalCostPerDay: Number(row.rental_cost_per_day || 0),
      trainFarePerPerson: Number(row.train_fare_per_person || 0),
      busFarePerPerson: Number(row.bus_fare_per_person || 0),
      foodBudgetBreakfast: Number(row.food_budget_breakfast || 120),
      foodBudgetLunch: Number(row.food_budget_lunch || 220),
      foodBudgetDinner: Number(row.food_budget_dinner || 280),
      foodBudgetSnacks: Number(row.food_budget_snacks || 100),
      hotelPerNight: Number(row.hotel_per_night || 1800),
      status: row.status as Trip["status"],
      inviteCode: String(row.invite_code),
      isDemo: Boolean(row.is_demo),
      roundTrip: true,
      coverImage: row.cover_image ? String(row.cover_image) : undefined,
      destinations: dests
        .map((d: Record<string, unknown>) => ({
          id: String(d.id),
          tripId: String(d.trip_id),
          name: String(d.name),
          state: d.state ? String(d.state) : undefined,
          country: String(d.country || "India"),
          lat: Number(d.lat),
          lng: Number(d.lng),
          orderIndex: Number(d.order_index || 0),
          stayNights: Number(d.stay_nights || 0),
          notes: d.notes ? String(d.notes) : undefined,
          estimatedEntryFee: Number(d.estimated_entry_fee || 0),
        }))
        .sort((a, b) => a.orderIndex - b.orderIndex),
      members: members.map((m: Record<string, unknown>, idx: number) => ({
        id: String(m.id),
        tripId: String(m.trip_id),
        userId: m.user_id ? String(m.user_id) : undefined,
        displayName: String(m.display_name),
        email: m.email ? String(m.email) : undefined,
        role: m.role as Trip["members"][number]["role"],
        status: m.status as Trip["members"][number]["status"],
        avatarColor: String(m.avatar_color || AVATAR_COLORS[idx % AVATAR_COLORS.length]),
        joinedAt: String(m.joined_at || new Date().toISOString()),
      })),
      vehicle: primaryVeh
        ? {
            id: String(primaryVeh.id),
            tripId: String(primaryVeh.trip_id),
            name: String(primaryVeh.name),
            vehicleType: primaryVeh.vehicle_type as NonNullable<Trip["vehicle"]>["vehicleType"],
            fuelType: primaryVeh.fuel_type as NonNullable<Trip["vehicle"]>["fuelType"],
            mileageKmPerUnit: Number(primaryVeh.mileage_km_per_unit),
            tankCapacityLitres: primaryVeh.tank_capacity_litres
              ? Number(primaryVeh.tank_capacity_litres)
              : undefined,
          }
        : undefined,
      route: primaryRoute
        ? {
            provider: (primaryRoute.provider as NonNullable<Trip["route"]>["provider"]) || "osrm",
            distanceKm: Number(primaryRoute.distance_km || 0),
            durationMinutes: Number(primaryRoute.duration_minutes || 0),
            geometry: Array.isArray(primaryRoute.geometry_geojson)
              ? (primaryRoute.geometry_geojson as [number, number][])
              : [],
            legs: Array.isArray(primaryRoute.legs)
              ? (primaryRoute.legs as NonNullable<Trip["route"]>["legs"])
              : [],
            isEstimate: primaryRoute.provider === "estimated",
            calculatedAt: String(primaryRoute.calculated_at || new Date().toISOString()),
            summary: String(primaryRoute.summary || ""),
          }
        : undefined,
      expenses: expenses.map((e: Record<string, unknown>) => ({
        id: String(e.id),
        tripId: String(e.trip_id),
        title: String(e.title),
        category: e.category as Expense["category"],
        amount: Number(e.amount),
        currency: "INR" as const,
        paidByMemberId: String(e.paid_by_member_id),
        splitType: (e.split_type as Expense["splitType"]) || "equal",
        expenseDate: String(e.expense_date),
        notes: e.notes ? String(e.notes) : undefined,
        createdAt: String(e.created_at),
        participants: Array.isArray(e.expense_participants)
          ? e.expense_participants.map((p: Record<string, unknown>) => ({
              memberId: String(p.member_id),
              shareAmount: Number(p.share_amount),
              isSettled: Boolean(p.is_settled),
            }))
          : [],
      })),
      settlements: settlements.map((s: Record<string, unknown>) => ({
        id: String(s.id),
        tripId: String(s.trip_id),
        fromMemberId: String(s.from_member_id),
        toMemberId: String(s.to_member_id),
        amount: Number(s.amount),
        status: s.status as Settlement["status"],
        paymentMethod: s.payment_method ? String(s.payment_method) : undefined,
        settledAt: s.settled_at ? String(s.settled_at) : undefined,
      })),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  });
}

export async function insertSupabaseTrip(
  supabase: SupabaseClient,
  trip: Trip,
  userId: string
): Promise<void> {
  const { data: created, error } = await supabase
    .from("trips")
    .insert({
      owner_id: userId,
      title: trip.title,
      description: trip.description,
      origin_name: trip.originName,
      origin_lat: trip.originLat,
      origin_lng: trip.originLng,
      start_date: trip.startDate,
      end_date: trip.endDate,
      travellers_count: trip.travellersCount,
      trip_type: trip.tripType,
      transport_mode: trip.transportMode,
      budget_per_person: trip.budgetPerPerson,
      accommodation_pref: trip.accommodationPref,
      food_pref: trip.foodPref,
      comfort_level: trip.comfortLevel,
      fuel_price_per_litre: trip.fuelPricePerLitre,
      toll_estimate: trip.tollEstimate,
      parking_estimate: trip.parkingEstimate,
      rental_cost_per_day: trip.rentalCostPerDay,
      train_fare_per_person: trip.trainFarePerPerson,
      bus_fare_per_person: trip.busFarePerPerson,
      food_budget_breakfast: trip.foodBudgetBreakfast,
      food_budget_lunch: trip.foodBudgetLunch,
      food_budget_dinner: trip.foodBudgetDinner,
      food_budget_snacks: trip.foodBudgetSnacks,
      hotel_per_night: trip.hotelPerNight,
      status: trip.status,
      invite_code: trip.inviteCode,
      is_demo: false,
    })
    .select("id")
    .single();

  if (error || !created) return;
  const dbTripId = created.id as string;

  if (trip.destinations.length > 0) {
    await supabase.from("destinations").insert(
      trip.destinations.map((d, idx) => ({
        trip_id: dbTripId,
        name: d.name,
        state: d.state,
        country: d.country || "India",
        lat: d.lat,
        lng: d.lng,
        order_index: idx,
        stay_nights: d.stayNights,
        notes: d.notes,
        estimated_entry_fee: d.estimatedEntryFee,
      }))
    );
  }

  if (trip.members.length > 0) {
    await supabase.from("trip_members").insert(
      trip.members.map((m, idx) => ({
        trip_id: dbTripId,
        user_id: idx === 0 ? userId : m.userId ?? null,
        display_name: m.displayName,
        email: m.email ?? null,
        role: m.role,
        status: m.status,
        avatar_color: m.avatarColor,
      }))
    );
  }

  if (trip.vehicle) {
    await supabase.from("vehicles").insert({
      trip_id: dbTripId,
      owner_id: userId,
      name: trip.vehicle.name,
      vehicle_type: trip.vehicle.vehicleType,
      fuel_type: trip.vehicle.fuelType,
      mileage_km_per_unit: trip.vehicle.mileageKmPerUnit,
      tank_capacity_litres: trip.vehicle.tankCapacityLitres ?? null,
    });
  }

  if (trip.route) {
    await supabase.from("trip_routes").insert({
      trip_id: dbTripId,
      provider: trip.route.provider,
      distance_km: trip.route.distanceKm,
      duration_minutes: trip.route.durationMinutes,
      geometry_geojson: trip.route.geometry,
      legs: trip.route.legs,
      summary: trip.route.summary,
    });
  }
}

export async function updateSupabaseTripFields(
  supabase: SupabaseClient,
  tripId: string,
  patch: Partial<Trip>
) {
  const dbPatch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.title !== undefined) dbPatch.title = patch.title;
  if (patch.description !== undefined) dbPatch.description = patch.description;
  if (patch.startDate !== undefined) dbPatch.start_date = patch.startDate;
  if (patch.endDate !== undefined) dbPatch.end_date = patch.endDate;
  if (patch.travellersCount !== undefined) dbPatch.travellers_count = patch.travellersCount;
  if (patch.transportMode !== undefined) dbPatch.transport_mode = patch.transportMode;
  if (patch.budgetPerPerson !== undefined) dbPatch.budget_per_person = patch.budgetPerPerson;
  if (patch.fuelPricePerLitre !== undefined) dbPatch.fuel_price_per_litre = patch.fuelPricePerLitre;
  if (patch.tollEstimate !== undefined) dbPatch.toll_estimate = patch.tollEstimate;
  if (patch.parkingEstimate !== undefined) dbPatch.parking_estimate = patch.parkingEstimate;
  if (patch.hotelPerNight !== undefined) dbPatch.hotel_per_night = patch.hotelPerNight;
  if (patch.trainFarePerPerson !== undefined) dbPatch.train_fare_per_person = patch.trainFarePerPerson;
  if (patch.busFarePerPerson !== undefined) dbPatch.bus_fare_per_person = patch.busFarePerPerson;
  if (patch.foodBudgetBreakfast !== undefined) dbPatch.food_budget_breakfast = patch.foodBudgetBreakfast;
  if (patch.foodBudgetLunch !== undefined) dbPatch.food_budget_lunch = patch.foodBudgetLunch;
  if (patch.foodBudgetDinner !== undefined) dbPatch.food_budget_dinner = patch.foodBudgetDinner;
  if (patch.foodBudgetSnacks !== undefined) dbPatch.food_budget_snacks = patch.foodBudgetSnacks;
  if (patch.status !== undefined) dbPatch.status = patch.status;

  if (Object.keys(dbPatch).length > 1) {
    await supabase.from("trips").update(dbPatch).eq("id", tripId);
  }
}

export async function insertSupabaseExpense(
  supabase: SupabaseClient,
  tripId: string,
  expense: Expense,
  userId: string
) {
  const { data: created, error } = await supabase
    .from("expenses")
    .insert({
      trip_id: tripId,
      title: expense.title,
      category: expense.category,
      amount: expense.amount,
      currency: expense.currency,
      paid_by_member_id: expense.paidByMemberId,
      split_type: expense.splitType,
      expense_date: expense.expenseDate,
      notes: expense.notes,
      created_by: userId,
    })
    .select("id")
    .single();

  if (error || !created) return;

  if (expense.participants.length > 0) {
    await supabase.from("expense_participants").insert(
      expense.participants.map((p) => ({
        expense_id: created.id,
        member_id: p.memberId,
        share_amount: p.shareAmount,
        is_settled: p.isSettled,
      }))
    );
  }
}

export async function fetchSupabaseSavedPlaces(
  supabase: SupabaseClient,
  userId: string
): Promise<SavedPlace[]> {
  const { data, error } = await supabase
    .from("saved_places")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map((r: Record<string, unknown>) => ({
    id: String(r.id),
    userId: String(r.user_id),
    tripId: r.trip_id ? String(r.trip_id) : undefined,
    name: String(r.name),
    category: r.category as SavedPlace["category"],
    lat: Number(r.lat),
    lng: Number(r.lng),
    address: r.address ? String(r.address) : undefined,
    rating: r.rating ? Number(r.rating) : undefined,
    priceHint: r.price_hint ? String(r.price_hint) : undefined,
    provider: String(r.provider || "osm"),
    isDemo: Boolean(r.is_demo),
    externalUrl: r.external_url ? String(r.external_url) : undefined,
    createdAt: String(r.created_at),
  }));
}

export async function fetchSupabaseNotifications(
  supabase: SupabaseClient,
  userId: string
): Promise<AppNotification[]> {
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error || !data) return [];
  return data.map((n: Record<string, unknown>) => ({
    id: String(n.id),
    tripId: n.trip_id ? String(n.trip_id) : undefined,
    type: n.type as AppNotification["type"],
    title: String(n.title),
    body: String(n.body),
    isRead: Boolean(n.is_read),
    createdAt: String(n.created_at),
  }));
}

export async function fetchSupabaseInvitations(
  supabase: SupabaseClient,
  email: string
): Promise<TripInvitation[]> {
  const { data, error } = await supabase
    .from("trip_invitations")
    .select("*, trips(title)")
    .eq("invited_email", email)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map((inv: Record<string, unknown>) => ({
    id: String(inv.id),
    tripId: String(inv.trip_id),
    tripTitle:
      (inv.trips as { title?: string } | null)?.title || "Shared Trip",
    invitedEmail: String(inv.invited_email),
    invitedByName: "Trip Organizer",
    role: inv.role as TripInvitation["role"],
    status: inv.status as TripInvitation["status"],
    token: String(inv.token),
    createdAt: String(inv.created_at),
  }));
}

export async function upsertSupabaseLocation(
  supabase: SupabaseClient,
  loc: LocationUpdate,
  userId: string
) {
  await supabase.from("location_updates").insert({
    trip_id: loc.tripId,
    member_id: loc.memberId,
    user_id: userId,
    lat: loc.lat,
    lng: loc.lng,
    accuracy_meters: loc.accuracyMeters ?? null,
    speed_kmh: loc.speedKmh ?? null,
    status: loc.status,
    updated_at: loc.updatedAt,
  });
}
