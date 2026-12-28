import type { DiscoveryPlace } from "@/types";
import { haversineKm } from "@/lib/utils";
import { buildGooglePlaceUrl } from "./maps";

export type OverpassCategory =
  | "fuel"
  | "ev_charging"
  | "hotel"
  | "restaurant"
  | "attraction"
  | "railway_station";

function buildOverpassQuery(lat: number, lng: number, radiusM: number, category: OverpassCategory): string {
  const filters: Record<OverpassCategory, string> = {
    fuel: `node["amenity"="fuel"](around:${radiusM},${lat},${lng});`,
    ev_charging: `node["amenity"="charging_station"](around:${radiusM},${lat},${lng});`,
    hotel: `node["tourism"~"hotel|hostel|guest_house|resort"](around:${radiusM},${lat},${lng});`,
    restaurant: `node["amenity"~"restaurant|cafe|fast_food"](around:${radiusM},${lat},${lng});`,
    attraction: `node["tourism"~"attraction|viewpoint|museum|waterfall|monument"](around:${radiusM},${lat},${lng});`,
    railway_station: `node["railway"="station"](around:${radiusM},${lat},${lng});`,
  };
  return `[out:json][timeout:10];(${filters[category]});out body 18;`;
}

export async function fetchNearbyPlacesOSM(
  lat: number,
  lng: number,
  category: OverpassCategory,
  radiusMeters = 8000
): Promise<DiscoveryPlace[]> {
  try {
    const query = buildOverpassQuery(lat, lng, radiusMeters, category);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) return [];
    const data = (await res.json()) as {
      elements?: Array<{
        id: number;
        lat: number;
        lon: number;
        tags?: Record<string, string>;
      }>;
    };

    if (!data.elements?.length) return [];

    return data.elements
      .filter((el) => el.tags?.name)
      .slice(0, 15)
      .map((el) => {
        const tags = el.tags || {};
        const dist = Math.round(haversineKm(lat, lng, el.lat, el.lon) * 10) / 10;
        const addrParts = [tags["addr:street"], tags["addr:suburb"], tags["addr:city"], tags["addr:state"]].filter(Boolean);
        const mappedCategory: DiscoveryPlace["category"] =
          category === "hotel"
            ? tags.tourism === "hostel"
              ? "hostel"
              : tags.tourism === "guest_house"
              ? "guesthouse"
              : "hotel"
            : category === "restaurant"
            ? tags.amenity === "cafe"
              ? "cafe"
              : "restaurant"
            : category;

        return {
          id: `osm_${el.id}`,
          name: tags.name,
          category: mappedCategory,
          lat: el.lat,
          lng: el.lon,
          address: addrParts.join(", ") || tags.brand || "OpenStreetMap location",
          distanceKm: dist,
          cuisine: tags.cuisine,
          openingHours: tags.opening_hours,
          contact: tags.phone || tags["contact:phone"],
          providerUrl: tags.website || buildGooglePlaceUrl(el.lat, el.lon, tags.name),
          amenities: [
            tags.internet_access === "yes" ? "Wi-Fi" : "",
            tags.parking ? "Parking" : "",
            tags.wheelchair === "yes" ? "Accessible" : "",
            tags.air_conditioning === "yes" ? "AC" : "",
          ].filter(Boolean),
          source: "live" as const,
          provider: "OpenStreetMap (Overpass)",
          verifiedPrice: false,
        };
      })
      .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
  } catch {
    return [];
  }
}
