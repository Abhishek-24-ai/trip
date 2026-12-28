import type { DiscoveryPlace } from "@/types";
import { fetchNearbyPlacesOSM } from "./places";

export const SAMPLE_FUEL_STATIONS: DiscoveryPlace[] = [
  {
    id: "demo_fuel_1",
    name: "IndianOil Highway Plaza — Sample Pin",
    category: "fuel",
    lat: 15.6980,
    lng: 74.1620,
    address: "NH-4A / Chorla Ghat Corridor (Sample)",
    distanceKm: 4.2,
    openingHours: "24/7 (typical highway station)",
    amenities: ["Petrol", "Diesel", "Air", "Restrooms"],
    source: "demo",
    provider: "Demo Fallback",
    verifiedPrice: false,
  },
  {
    id: "demo_fuel_2",
    name: "HPCL Auto Care Station — Sample Pin",
    category: "fuel",
    lat: 15.6120,
    lng: 73.9800,
    address: "Ponda-Belagavi Highway (Sample)",
    distanceKm: 7.8,
    openingHours: "06:00–23:00 (typical)",
    amenities: ["Petrol", "Diesel", "UPI Accepted"],
    source: "demo",
    provider: "Demo Fallback",
    verifiedPrice: false,
  },
  {
    id: "demo_ev_1",
    name: "Tata Power EZ Charge Hub — Sample Pin",
    category: "ev_charging",
    lat: 15.5120,
    lng: 73.8540,
    address: "Porvorim Highway Hub, Goa (Sample)",
    distanceKm: 3.1,
    openingHours: "24/7 (verify in charger app)",
    amenities: ["CCS2 Fast Charger", "Parking"],
    source: "demo",
    provider: "Demo Fallback",
    verifiedPrice: false,
  },
];

export async function discoverFuelAndEV(
  lat: number,
  lng: number,
  includeEV = true
): Promise<{ items: DiscoveryPlace[]; mode: "live" | "demo"; note: string }> {
  const [fuel, ev] = await Promise.all([
    fetchNearbyPlacesOSM(lat, lng, "fuel", 12000),
    includeEV ? fetchNearbyPlacesOSM(lat, lng, "ev_charging", 18000) : Promise.resolve([]),
  ]);

  const combined = [...fuel, ...ev].sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));

  if (combined.length > 0) {
    return {
      items: combined,
      mode: "live",
      note: "Real station locations retrieved from OpenStreetMap. Live fuel pump prices & charger slot availability are not fabricated.",
    };
  }

  return {
    items: SAMPLE_FUEL_STATIONS,
    mode: "demo",
    note: "Overpass returned no stations or is temporarily unreachable. Showing sample fallback pins without fuel prices.",
  };
}
