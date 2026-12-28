import type { Coordinates, RouteLeg, TripRoute } from "@/types";
import { haversineKm } from "@/lib/utils";

export interface NamedWaypoint extends Coordinates {
  name: string;
}

/**
 * Calculates driving routes across multiple waypoints using OSRM (free OpenStreetMap routing).
 * Falls back cleanly to haversine road-factor estimate (clearly marked isEstimate=true).
 */
export async function calculateMultiStopRoute(
  waypoints: NamedWaypoint[],
  profile: "driving" | "cycling" = "driving"
): Promise<TripRoute> {
  if (waypoints.length < 2) {
    return {
      provider: "estimated",
      distanceKm: 0,
      durationMinutes: 0,
      geometry: waypoints.map((w) => [w.lat, w.lng]),
      legs: [],
      isEstimate: true,
      calculatedAt: new Date().toISOString(),
      summary: "Add at least one destination to calculate a route.",
    };
  }

  try {
    const coordsString = waypoints.map((w) => `${w.lng},${w.lat}`).join(";");
    const osrmUrl = `https://router.project-osrm.org/route/v1/${profile}/${coordsString}?overview=full&geometries=geojson&alternatives=true&steps=false`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(osrmUrl, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error("OSRM routing request failed");

    const data = (await res.json()) as {
      code: string;
      routes: Array<{
        distance: number;
        duration: number;
        geometry: { coordinates: [number, number][] };
        legs: Array<{ distance: number; duration: number; summary?: string }>;
      }>;
    };

    if (data.code !== "Ok" || !data.routes?.length) {
      throw new Error("No route returned by OSRM");
    }

    const primary = data.routes[0];
    const geometry: [number, number][] = primary.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
    const legs: RouteLeg[] = primary.legs.map((leg, i) => ({
      fromName: waypoints[i]?.name ?? `Stop ${i + 1}`,
      toName: waypoints[i + 1]?.name ?? `Stop ${i + 2}`,
      distanceKm: Math.round((leg.distance / 1000) * 10) / 10,
      durationMinutes: Math.round(leg.duration / 60),
    }));

    const alternatives = data.routes.slice(1).map((alt, idx) => ({
      summary: `Alternative Route ${idx + 1}`,
      distanceKm: Math.round((alt.distance / 1000) * 10) / 10,
      durationMinutes: Math.round(alt.duration / 60),
      geometry: alt.geometry.coordinates.map(([lng, lat]) => [lat, lng] as [number, number]),
    }));

    return {
      provider: "osrm",
      distanceKm: Math.round((primary.distance / 1000) * 10) / 10,
      durationMinutes: Math.round(primary.duration / 60),
      geometry,
      legs,
      isEstimate: false,
      calculatedAt: new Date().toISOString(),
      summary: `${waypoints[0].name} → ${waypoints[waypoints.length - 1].name} via OSRM highway routing`,
      alternatives,
    };
  } catch {
    // Graceful fallback: straight-line × 1.28 Indian highway curvature factor
    const legs: RouteLeg[] = [];
    let totalKm = 0;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      const dist = Math.round(haversineKm(a.lat, a.lng, b.lat, b.lng) * 1.28 * 10) / 10;
      const dur = Math.round((dist / (profile === "cycling" ? 45 : 54)) * 60);
      totalKm += dist;
      legs.push({
        fromName: a.name,
        toName: b.name,
        distanceKm: dist,
        durationMinutes: dur,
      });
    }
    return {
      provider: "estimated",
      distanceKm: Math.round(totalKm * 10) / 10,
      durationMinutes: legs.reduce((s, l) => s + l.durationMinutes, 0),
      geometry: waypoints.map((w) => [w.lat, w.lng]),
      legs,
      isEstimate: true,
      calculatedAt: new Date().toISOString(),
      summary: `Estimated road distance (OSRM offline fallback) — verify before departure`,
    };
  }
}
