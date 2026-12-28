import type { TrainOption } from "@/types";
import { fetchNearbyPlacesOSM } from "./places";
import type { DiscoveryPlace } from "@/types";

export async function searchRailwayStationsNear(
  lat: number,
  lng: number
): Promise<DiscoveryPlace[]> {
  return fetchNearbyPlacesOSM(lat, lng, "railway_station", 25000);
}

/**
 * Live train schedules & fares MUST only be returned when a real railway API is configured.
 * Never fabricate live IRCTC availability or ticket pricing.
 */
export async function searchTrains(params: {
  from: string;
  to: string;
  date: string;
}): Promise<{
  connected: boolean;
  trains: TrainOption[];
  message: string;
}> {
  const baseUrl = process.env.RAILWAY_API_BASE_URL;
  const apiKey = process.env.RAILWAY_API_KEY;

  if (!baseUrl || !apiKey) {
    return {
      connected: false,
      trains: [],
      message:
        "No live Indian Railways API provider is configured. To keep pricing accurate and trustworthy, TRIPMATE AI never fabricates live train schedules or IRCTC seat availability. Enter your verified fare manually in the Cost Calculator or configure RAILWAY_API_BASE_URL & RAILWAY_API_KEY.",
    };
  }

  try {
    const res = await fetch(
      `${baseUrl}?from=${encodeURIComponent(params.from)}&to=${encodeURIComponent(params.to)}&date=${encodeURIComponent(params.date)}`,
      { headers: { Authorization: `Bearer ${apiKey}` } }
    );
    if (!res.ok) throw new Error("Railway provider returned error");
    const json = await res.json();
    return {
      connected: true,
      trains: Array.isArray(json.trains) ? json.trains : [],
      message: "Live train data retrieved from configured provider.",
    };
  } catch {
    return {
      connected: true,
      trains: [],
      message: "Configured railway API could not be reached. Please try again or enter fares manually.",
    };
  }
}
