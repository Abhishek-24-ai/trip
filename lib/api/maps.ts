import type { Coordinates } from "@/types";

export type MapProviderType = "osm" | "google" | "mapbox";

export interface PlaceSuggestion {
  id: string;
  name: string;
  displayName: string;
  state?: string;
  country: string;
  lat: number;
  lng: number;
  source: "live" | "demo";
}

export function getActiveMapProvider(): MapProviderType {
  const configured = (process.env.NEXT_PUBLIC_MAP_PROVIDER || "osm").toLowerCase();
  if (configured === "google" && process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) return "google";
  if (configured === "mapbox" && process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN) return "mapbox";
  return "osm";
}

// Curated offline India destination fallback so search always works even offline/rate-limited
export const POPULAR_INDIA_PLACES: PlaceSuggestion[] = [
  { id: "in_belagavi", name: "Belagavi", displayName: "Belagavi, Karnataka, India", state: "Karnataka", country: "India", lat: 15.8497, lng: 74.4977, source: "demo" },
  { id: "in_panaji", name: "Panaji, Goa", displayName: "Panaji, North Goa, Goa, India", state: "Goa", country: "India", lat: 15.4909, lng: 73.8278, source: "demo" },
  { id: "in_baga", name: "Baga Beach", displayName: "Baga Beach, North Goa, Goa, India", state: "Goa", country: "India", lat: 15.5553, lng: 73.7517, source: "demo" },
  { id: "in_palolem", name: "Palolem Beach", displayName: "Palolem Beach, South Goa, Goa, India", state: "Goa", country: "India", lat: 15.0100, lng: 74.0232, source: "demo" },
  { id: "in_dudhsagar", name: "Dudhsagar Falls", displayName: "Dudhsagar Falls, Sonaulim, Goa, India", state: "Goa", country: "India", lat: 15.3144, lng: 74.3143, source: "demo" },
  { id: "in_bengaluru", name: "Bengaluru", displayName: "Bengaluru, Karnataka, India", state: "Karnataka", country: "India", lat: 12.9716, lng: 77.5946, source: "demo" },
  { id: "in_coorg", name: "Madikeri (Coorg)", displayName: "Madikeri, Kodagu, Karnataka, India", state: "Karnataka", country: "India", lat: 12.4244, lng: 75.7382, source: "demo" },
  { id: "in_chikmagalur", name: "Chikmagalur", displayName: "Chikmagalur, Karnataka, India", state: "Karnataka", country: "India", lat: 13.3161, lng: 75.7720, source: "demo" },
  { id: "in_mysuru", name: "Mysuru", displayName: "Mysuru, Karnataka, India", state: "Karnataka", country: "India", lat: 12.2958, lng: 76.6394, source: "demo" },
  { id: "in_hampi", name: "Hampi", displayName: "Hampi, Vijayanagara, Karnataka, India", state: "Karnataka", country: "India", lat: 15.3350, lng: 76.4600, source: "demo" },
  { id: "in_gokarna", name: "Gokarna", displayName: "Gokarna, Uttara Kannada, Karnataka, India", state: "Karnataka", country: "India", lat: 14.5479, lng: 74.3188, source: "demo" },
  { id: "in_mumbai", name: "Mumbai", displayName: "Mumbai, Maharashtra, India", state: "Maharashtra", country: "India", lat: 19.0760, lng: 72.8777, source: "demo" },
  { id: "in_pune", name: "Pune", displayName: "Pune, Maharashtra, India", state: "Maharashtra", country: "India", lat: 18.5204, lng: 73.8567, source: "demo" },
  { id: "in_lonavala", name: "Lonavala", displayName: "Lonavala, Maharashtra, India", state: "Maharashtra", country: "India", lat: 18.7546, lng: 73.4062, source: "demo" },
  { id: "in_mahabaleshwar", name: "Mahabaleshwar", displayName: "Mahabaleshwar, Maharashtra, India", state: "Maharashtra", country: "India", lat: 17.9307, lng: 73.6477, source: "demo" },
  { id: "in_jaipur", name: "Jaipur", displayName: "Jaipur, Rajasthan, India", state: "Rajasthan", country: "India", lat: 26.9124, lng: 75.7873, source: "demo" },
  { id: "in_udaipur", name: "Udaipur", displayName: "Udaipur, Rajasthan, India", state: "Rajasthan", country: "India", lat: 24.5854, lng: 73.7125, source: "demo" },
  { id: "in_manali", name: "Manali", displayName: "Manali, Himachal Pradesh, India", state: "Himachal Pradesh", country: "India", lat: 32.2432, lng: 77.1892, source: "demo" },
  { id: "in_shimla", name: "Shimla", displayName: "Shimla, Himachal Pradesh, India", state: "Himachal Pradesh", country: "India", lat: 31.1048, lng: 77.1734, source: "demo" },
  { id: "in_rishikesh", name: "Rishikesh", displayName: "Rishikesh, Uttarakhand, India", state: "Uttarakhand", country: "India", lat: 30.0869, lng: 78.2676, source: "demo" },
  { id: "in_munnar", name: "Munnar", displayName: "Munnar, Kerala, India", state: "Kerala", country: "India", lat: 10.0889, lng: 77.0595, source: "demo" },
  { id: "in_ooty", name: "Ooty", displayName: "Udhagamandalam (Ooty), Tamil Nadu, India", state: "Tamil Nadu", country: "India", lat: 11.4102, lng: 76.6950, source: "demo" },
  { id: "in_kodaikanal", name: "Kodaikanal", displayName: "Kodaikanal, Tamil Nadu, India", state: "Tamil Nadu", country: "India", lat: 10.2381, lng: 77.4892, source: "demo" },
  { id: "in_pondicherry", name: "Puducherry", displayName: "Puducherry, India", state: "Puducherry", country: "India", lat: 11.9416, lng: 79.8083, source: "demo" },
  { id: "in_hyderabad", name: "Hyderabad", displayName: "Hyderabad, Telangana, India", state: "Telangana", country: "India", lat: 17.3850, lng: 78.4867, source: "demo" },
  { id: "in_delhi", name: "New Delhi", displayName: "New Delhi, Delhi, India", state: "Delhi", country: "India", lat: 28.6139, lng: 77.2090, source: "demo" },
  { id: "in_agra", name: "Agra", displayName: "Agra, Uttar Pradesh, India", state: "Uttar Pradesh", country: "India", lat: 27.1767, lng: 78.0081, source: "demo" },
  { id: "in_varanasi", name: "Varanasi", displayName: "Varanasi, Uttar Pradesh, India", state: "Uttar Pradesh", country: "India", lat: 25.3176, lng: 82.9739, source: "demo" },
  { id: "in_leh", name: "Leh, Ladakh", displayName: "Leh, Ladakh, India", state: "Ladakh", country: "India", lat: 34.1526, lng: 77.5771, source: "demo" },
  { id: "in_darjeeling", name: "Darjeeling", displayName: "Darjeeling, West Bengal, India", state: "West Bengal", country: "India", lat: 27.0410, lng: 88.2663, source: "demo" },
];

export async function searchPlaces(query: string): Promise<PlaceSuggestion[]> {
  const q = query.trim();
  if (q.length < 2) return POPULAR_INDIA_PLACES.slice(0, 8);

  const localMatches = POPULAR_INDIA_PLACES.filter(
    (p) =>
      p.name.toLowerCase().includes(q.toLowerCase()) ||
      p.displayName.toLowerCase().includes(q.toLowerCase())
  );

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&countrycodes=in&q=${encodeURIComponent(
      q
    )}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "Accept-Language": "en", "User-Agent": "TripMateAI/1.0" },
    });
    clearTimeout(timer);

    if (!res.ok) return localMatches.length ? localMatches : POPULAR_INDIA_PLACES.slice(0, 6);

    const data = (await res.json()) as Array<{
      place_id: number;
      name?: string;
      display_name: string;
      lat: string;
      lon: string;
      address?: { state?: string; country?: string };
    }>;

    if (!Array.isArray(data) || data.length === 0) return localMatches;

    return data.map((item) => ({
      id: `osm_${item.place_id}`,
      name: item.name || item.display_name.split(",")[0],
      displayName: item.display_name,
      state: item.address?.state,
      country: item.address?.country || "India",
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
      source: "live",
    }));
  } catch {
    return localMatches.length ? localMatches : POPULAR_INDIA_PLACES.slice(0, 6);
  }
}

export function buildGoogleDirectionsUrl(origin: Coordinates, dest: Coordinates): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${dest.lat},${dest.lng}`;
}

export function buildGooglePlaceUrl(lat: number, lng: number, label?: string): string {
  const query = label ? `${encodeURIComponent(label)}@${lat},${lng}` : `${lat},${lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
