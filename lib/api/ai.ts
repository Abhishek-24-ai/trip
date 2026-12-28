import type { Trip } from "@/types";
import { calculateTripBudget } from "@/lib/calculations/trip-budget";
import { compareTransportModes } from "@/lib/calculations/transport-comparison";
import { formatDuration, formatINR, formatKm, getTripDays } from "@/lib/utils";

/**
 * Deterministic TripMate Intelligence fallback advisor when no external LLM key is configured.
 * Strictly grounded in the user's real trip context & calculated estimates — NEVER invents live prices.
 */
export function generateGroundedLocalAdvice(prompt: string, trip?: Trip | null): {
  reply: string;
  dataNote: string;
} {
  const q = prompt.toLowerCase();

  if (trip) {
    const budget = calculateTripBudget(trip);
    const days = getTripDays(trip.startDate, trip.endDate);
    const oneWayKm = trip.route?.distanceKm || 160;
    const comparisons = compareTransportModes({
      distanceKm: oneWayKm,
      roundTrip: trip.roundTrip ?? true,
      days,
      travellers: trip.travellersCount,
      carMileage: trip.vehicle?.mileageKmPerUnit ?? 15,
      bikeMileage: 38,
      fuelPrice: trip.fuelPricePerLitre,
      rentalPerDay: trip.rentalCostPerDay || 2200,
      manualTrainFarePerPerson: trip.trainFarePerPerson || undefined,
      manualBusFarePerPerson: trip.busFarePerPerson || undefined,
      parkingEstimate: trip.parkingEstimate,
      tollEstimate: trip.tollEstimate,
    });

    if (q.includes("compare") || q.includes("car") || q.includes("train") || q.includes("bike") || q.includes("bus")) {
      const sorted = [...comparisons].sort((a, b) => a.costPerPerson - b.costPerPerson);
      const lines = sorted.map(
        (c, idx) =>
          `${idx + 1}. **${c.label}** — ${formatINR(c.totalCost)} total (${formatINR(c.costPerPerson)}/person, ~${formatDuration(c.durationMinutes)}) *${c.priceSource === "manual" ? "Manual fare" : "Estimated"}*`
      );
      return {
        reply: `### Transport Comparison for ${trip.title}\nBased on **${formatKm(oneWayKm)} one-way** (${trip.roundTrip ? "round-trip" : "one-way"}) for **${trip.travellersCount} travellers**:\n\n${lines.join("\n")}\n\n**Recommendation:** **${sorted[0].label}** has the lowest estimated cost at **${formatINR(sorted[0].costPerPerson)}/person**. Own car offers maximum flexibility if you plan multiple scenic stops.\n\n*Note: No live IRCTC or fuel pump price API is connected; rail/bus fares without manual entry are baseline estimates.*`,
        dataNote: "Calculated from trip metrics (Estimated — no live LLM key configured).",
      };
    }

    if (q.includes("budget") || q.includes("contribute") || q.includes("cost") || q.includes("split") || q.includes("money")) {
      const missing: string[] = [];
      if (!trip.route?.distanceKm) missing.push("exact road route distance");
      if (trip.transportMode === "train" && !trip.trainFarePerPerson) missing.push("verified train ticket fare");
      if (!trip.expenses.length) missing.push("actual booked expenses");

      return {
        reply: `### Budget & Contribution Summary — ${trip.title}\n- **Estimated Grand Total:** ${formatINR(budget.grandTotal)} (${days} days / ${budget.nights} nights)\n- **Recommended Contribution per Person:** **${formatINR(budget.perPersonTotal)}**\n- **Target Budget per Person:** ${formatINR(trip.budgetPerPerson)}\n- **Status:** ${budget.status === "under" ? `Under target by ${formatINR(budget.variancePerPerson)}/person` : budget.status === "over" ? `Over target by ${formatINR(Math.abs(budget.variancePerPerson))}/person` : "Right on track"}\n\n#### Breakdown (Estimated)\n- Transport: **${formatINR(budget.transportTotal)}**\n- Stay (${budget.roomsRequired} room/bed units × ${budget.nights} nights): **${formatINR(budget.stayTotal)}**\n- Food (${formatINR(budget.dailyFoodPerPerson)}/day × ${trip.travellersCount} travellers): **${formatINR(budget.foodTotal)}**\n- Activities / Entry Fees: **${formatINR(budget.activitiesTotal)}**\n- 8% Safety Buffer: **${formatINR(budget.bufferTotal)}**\n${missing.length ? `\n**Missing details to confirm:** ${missing.join(", ")}.` : ""}`,
        dataNote: "Grounded in TripMate Cost Engine (Estimated).",
      };
    }

    if (q.includes("itinerary") || q.includes("plan") || q.includes("day") || q.includes("stop")) {
      const destNames = trip.destinations.map((d) => d.name).join(" → ") || "your destination";
      const dayBlocks = Array.from({ length: days }).map((_, i) => {
        if (i === 0)
          return `**Day 1 — Departure & Arrival**\n- Start early from ${trip.originName} to avoid city traffic.\n- Plan a fuel + breakfast break every ~120 km.\n- Arrive at ${trip.destinations[0]?.name || destNames}, check in, and explore a sunset viewpoint nearby.`;
        if (i === days - 1)
          return `**Day ${days} — Wrap-up & Return**\n- Morning local sightseeing or souvenir shopping.\n- Settle group expenses on the Expenses tab before departure.\n- Drive back comfortably toward ${trip.originName}.`;
        return `**Day ${i + 1} — Explore ${trip.destinations[Math.min(i, trip.destinations.length - 1)]?.name || destNames}**\n- Visit top local attractions and viewpoints in the morning.\n- Enjoy regional food for lunch (target ~${formatINR(trip.foodBudgetLunch)}/person).\n- Relaxed evening stroll and group dinner.`;
      });
      return {
        reply: `### Suggested ${days}-Day Itinerary: ${trip.title}\nRoute: **${trip.originName} → ${destNames}**\n\n${dayBlocks.join("\n\n")}\n\n*Tip: Open the **Map** tab to load real OpenStreetMap fuel stations, restaurants, and EV chargers along this corridor.*`,
        dataNote: "Structured local planner (configure GEMINI_API_KEY in Settings for custom LLM itineraries).",
      };
    }

    if (q.includes("hotel") || q.includes("stay") || q.includes("accommodation")) {
      return {
        reply: `### Accommodation Guidance for ${trip.title}\nFor **${trip.travellersCount} travellers** with a **${trip.accommodationPref}** preference:\n- Estimated units needed: **${budget.roomsRequired}** (${trip.accommodationPref === "hostel" ? "beds" : "double rooms"})\n- Planned rate: **${formatINR(trip.hotelPerNight)}/night** (total stay estimate: **${formatINR(budget.stayTotal)}**)\n\nOpen **Hotels** in the sidebar to inspect live OpenStreetMap accommodation pins near ${trip.destinations[0]?.name || "your destination"} or compare sample listings. Live room pricing & instant booking require a partner API.`,
        dataNote: "Grounded in trip accommodation settings (no live hotel pricing API connected).",
      };
    }
  }

  // General India travel prompt
  return {
    reply: `### TripMate Intelligence — Quick Guide\nI received: *"${prompt}"*\n\nHere's what I can analyze accurately right now:\n- **Full Cost Breakdowns** (fuel formula \`(distance / mileage) × fuel price + tolls + parking\`, stay, food, and 8% buffer)\n- **Transport Comparisons** (Own Car vs Rental Car vs Bike vs Train vs Bus)\n- **Day-by-Day Itinerary Skeletons** for your selected trip\n- **Group Split Optimization** (minimizing friend-to-friend repayments)\n\nSelect an active trip in the selector above, or try asking:\n1. *"Compare travelling by car versus train"*\n2. *"How much money should each person contribute?"*\n3. *"Build a day-by-day itinerary for this trip"*\n\n*To enable full free-form generative AI powered by Gemini, add \`GEMINI_API_KEY\` to your server environment.*`,
    dataNote: "Local TripMate Engine (Gemini API key not configured).",
  };
}
