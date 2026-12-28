"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Fuel,
  Hotel,
  Loader2,
  MapPin,
  Navigation,
  Pause,
  Play,
  RefreshCw,
  ShieldAlert,
  Square,
  TrainFront,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { TripSubNav } from "@/components/trip/TripSubNav";
import { PlaceSearchInput } from "@/components/map/PlaceSearchInput";
import { Badge, Button, Card, DataBadge, EmptyState } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import { calculateMultiStopRoute } from "@/lib/api/routes";
import { discoverFuelAndEV } from "@/lib/api/fuel";
import { discoverHotelsNear } from "@/lib/api/hotels";
import { discoverRestaurantsNear } from "@/lib/api/restaurants";
import { searchRailwayStationsNear } from "@/lib/api/trains";
import { buildGoogleDirectionsUrl } from "@/lib/api/maps";
import { formatDuration, formatKm, uid } from "@/lib/utils";
import type { DiscoveryPlace, Destination } from "@/types";
import type { MapMarkerItem } from "@/components/map/InteractiveMap";

const InteractiveMap = dynamic(
  () => import("@/components/map/InteractiveMap").then((m) => m.InteractiveMap),
  { ssr: false, loading: () => <div className="h-[460px] rounded-2xl bg-slate-900 animate-pulse" /> }
);

type PoiTab = "none" | "fuel" | "hotel" | "restaurant" | "railway";

export default function TripMapPage() {
  const { id } = useParams<{ id: string }>();
  const {
    user,
    getTripById,
    updateTrip,
    locationUpdates,
    upsertLocationUpdate,
    removeLocationUpdate,
  } = useApp();
  const trip = getTripById(id);

  const [routing, setRouting] = useState(false);
  const [poiTab, setPoiTab] = useState<PoiTab>("none");
  const [poiLoading, setPoiLoading] = useState(false);
  const [poiItems, setPoiItems] = useState<DiscoveryPlace[]>([]);
  const [poiNote, setPoiNote] = useState("");
  const [poiMode, setPoiMode] = useState<"live" | "demo">("live");

  // Opt-in GPS tracking state
  const [gpsState, setGpsState] = useState<"stopped" | "active" | "paused">("stopped");
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== "undefined") {
        navigator.geolocation?.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  if (!trip) {
    return (
      <AppShell>
        <EmptyState
          icon={<MapPin className="h-6 w-6" />}
          title="Trip not found"
          description="Could not locate this trip."
          action={<Link href="/trips"><Button>Back to Trips</Button></Link>}
        />
      </AppShell>
    );
  }

  const refreshRoute = async (customDestinations?: Destination[]) => {
    const dests = customDestinations ?? trip.destinations;
    setRouting(true);
    try {
      const waypoints = [
        { name: trip.originName, lat: trip.originLat, lng: trip.originLng },
        ...dests.map((d) => ({ name: d.name, lat: d.lat, lng: d.lng })),
      ];
      const route = await calculateMultiStopRoute(waypoints, "driving");
      updateTrip(trip.id, { destinations: dests, route });
      toast.success(
        route.isEstimate
          ? "Updated route using estimated road distance fallback."
          : `Live OSRM route updated: ${formatKm(route.distanceKm)}`
      );
    } finally {
      setRouting(false);
    }
  };

  const reorderStop = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= trip.destinations.length) return;
    const copy = [...trip.destinations];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    const normalized = copy.map((d, i) => ({ ...d, orderIndex: i }));
    await refreshRoute(normalized);
  };

  const loadPoi = async (tab: PoiTab) => {
    if (tab === poiTab) {
      setPoiTab("none");
      setPoiItems([]);
      return;
    }
    setPoiTab(tab);
    setPoiLoading(true);
    const anchor = trip.destinations[trip.destinations.length - 1] || {
      lat: trip.originLat,
      lng: trip.originLng,
    };

    try {
      if (tab === "fuel") {
        const res = await discoverFuelAndEV(anchor.lat, anchor.lng, true);
        setPoiItems(res.items);
        setPoiMode(res.mode);
        setPoiNote(res.note);
      } else if (tab === "hotel") {
        const res = await discoverHotelsNear(anchor.lat, anchor.lng, 10000);
        setPoiItems(res.items);
        setPoiMode(res.mode);
        setPoiNote(res.note);
      } else if (tab === "restaurant") {
        const res = await discoverRestaurantsNear(anchor.lat, anchor.lng, 8000);
        setPoiItems(res.items);
        setPoiMode(res.mode);
        setPoiNote(res.note);
      } else if (tab === "railway") {
        const stations = await searchRailwayStationsNear(anchor.lat, anchor.lng);
        setPoiItems(stations);
        setPoiMode(stations.length > 0 ? "live" : "demo");
        setPoiNote(
          stations.length > 0
            ? "Nearest railway stations from OpenStreetMap Overpass. Live train availability requires a railway API."
            : "No railway stations returned in 25 km radius via Overpass."
        );
      }
    } finally {
      setPoiLoading(false);
    }
  };

  const startTracking = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      toast.error("Your browser does not support Geolocation.");
      return;
    }
    toast.info("Requesting explicit location permission for opt-in sharing...");
    const idWatch = navigator.geolocation.watchPosition(
      (pos) => {
        upsertLocationUpdate({
          id: uid("loc"),
          tripId: trip.id,
          memberId: user?.id || "self",
          displayName: user?.fullName || "You",
          avatarColor: "#06b6d4",
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyMeters: Math.round(pos.coords.accuracy),
          speedKmh: pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : undefined,
          status: "active",
          isDemo: false,
          updatedAt: new Date().toISOString(),
        });
        setGpsState("active");
      },
      (err) => {
        toast.error(`Location permission denied or unavailable: ${err.message}`);
        setGpsState("stopped");
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
    watchIdRef.current = idWatch;
  };

  const pauseTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation?.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGpsState("paused");
    toast.info("Location sharing paused.");
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation?.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    removeLocationUpdate(trip.id, user?.id || "self");
    setGpsState("stopped");
    toast.success("Location sharing stopped and cleared.");
  };

  const tripLocations = locationUpdates.filter((l) => l.tripId === trip.id);

  const markers: MapMarkerItem[] = [
    {
      id: "origin",
      lat: trip.originLat,
      lng: trip.originLng,
      title: `Start: ${trip.originName}`,
      subtitle: "Trip origin",
      type: "origin",
    },
    ...trip.destinations.map((d, i) => ({
      id: d.id,
      lat: d.lat,
      lng: d.lng,
      title: d.name,
      subtitle: `Stop ${i + 1}${d.stayNights ? ` · ${d.stayNights} night(s)` : ""}`,
      type: "destination" as const,
      orderNumber: i + 1,
    })),
    ...poiItems.map((p) => ({
      id: p.id,
      lat: p.lat,
      lng: p.lng,
      title: p.name,
      subtitle: `${p.address}${p.distanceKm ? ` · ${p.distanceKm} km` : ""}`,
      type:
        p.category === "fuel"
          ? ("fuel" as const)
          : p.category === "ev_charging"
          ? ("ev_charging" as const)
          : p.category === "hotel" || p.category === "hostel" || p.category === "guesthouse"
          ? ("hotel" as const)
          : p.category === "railway_station"
          ? ("railway_station" as const)
          : ("restaurant" as const),
    })),
    ...tripLocations.map((loc) => ({
      id: `gps_${loc.memberId}`,
      lat: loc.lat,
      lng: loc.lng,
      title: `${loc.displayName} (Live)`,
      subtitle: `Updated ${new Date(loc.updatedAt).toLocaleTimeString()}`,
      type: "member" as const,
      color: loc.avatarColor,
    })),
  ];

  const altRoutes = trip.route?.alternatives?.map((a) => a.geometry) || [];

  return (
    <AppShell>
      <TripSubNav trip={trip} />

      <div className="space-y-5">
        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => refreshRoute()} disabled={routing}>
              {routing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
              Refresh Live Route
            </Button>
            {trip.destinations.length > 0 && (
              <a
                href={buildGoogleDirectionsUrl(
                  { lat: trip.originLat, lng: trip.originLng },
                  {
                    lat: trip.destinations[trip.destinations.length - 1].lat,
                    lng: trip.destinations[trip.destinations.length - 1].lng,
                  }
                )}
                target="_blank"
                rel="noreferrer"
              >
                <Button size="sm" variant="outline">
                  <ExternalLink className="h-3.5 w-3.5" /> Open in Google Maps
                </Button>
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: "fuel" as PoiTab, label: "Fuel & EV", icon: Fuel },
              { key: "hotel" as PoiTab, label: "Hotels", icon: Hotel },
              { key: "restaurant" as PoiTab, label: "Food", icon: UtensilsCrossed },
              { key: "railway" as PoiTab, label: "Stations", icon: TrainFront },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <Button
                  key={b.key}
                  size="sm"
                  variant={poiTab === b.key ? "navy" : "outline"}
                  onClick={() => loadPoi(b.key)}
                >
                  <Icon className="h-3.5 w-3.5" /> {b.label}
                </Button>
              );
            })}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          {/* Map */}
          <div className="lg:col-span-8 space-y-4">
            <Card className="p-2">
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold">
                    {formatKm(trip.route?.distanceKm || 0)} one-way
                  </span>
                  <span className="text-slate-400">·</span>
                  <span>~{formatDuration(trip.route?.durationMinutes || 0)}</span>
                  <span className="text-slate-400">·</span>
                  <span className="uppercase text-[10px] font-mono text-sky-500">
                    {trip.route?.provider || "estimated"}
                  </span>
                </div>
                <DataBadge source={trip.route?.isEstimate ? "estimated" : "live"} />
              </div>
              <InteractiveMap
                markers={markers}
                routeGeometry={trip.route?.geometry || []}
                altRoutes={altRoutes}
                heightClass="h-[460px]"
              />
            </Card>

            {/* Nearby Discovery Results */}
            {poiTab !== "none" && (
              <Card className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-sm capitalize">Nearby {poiTab} Results</h3>
                  <DataBadge source={poiMode} />
                </div>
                <p className="text-xs text-slate-500">{poiNote}</p>
                {poiLoading ? (
                  <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin text-sky-500" />
                    Querying OpenStreetMap Overpass API...
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
                    {poiItems.map((item) => (
                      <div key={item.id} className="rounded-xl border border-[var(--border)] p-3 text-xs space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">{item.name}</p>
                          {item.distanceKm !== undefined && (
                            <Badge variant="neutral">{item.distanceKm} km</Badge>
                          )}
                        </div>
                        <p className="text-slate-500">{item.address}</p>
                        {item.openingHours && <p className="text-slate-400">Hours: {item.openingHours}</p>}
                        {item.priceRange && <p className="text-sky-500 font-medium">{item.priceRange}</p>}
                        {item.providerUrl && (
                          <a
                            href={item.providerUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-sky-500 hover:underline pt-1"
                          >
                            Directions / Details <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Right Panel: Stops Reordering + Opt-in Live GPS */}
          <div className="lg:col-span-4 space-y-4">
            <Card className="p-4 space-y-3">
              <h3 className="text-sm font-bold">Manage & Reorder Stops</h3>
              <PlaceSearchInput
                value=""
                placeholder="Add another stop to route..."
                onSelect={async (p) => {
                  const next: Destination[] = [
                    ...trip.destinations,
                    {
                      id: uid("dest"),
                      tripId: trip.id,
                      name: p.name,
                      state: p.state,
                      country: p.country,
                      lat: p.lat,
                      lng: p.lng,
                      orderIndex: trip.destinations.length,
                      stayNights: 0,
                      estimatedEntryFee: 0,
                    },
                  ];
                  await refreshRoute(next);
                }}
              />
              <div className="space-y-2">
                {trip.destinations.map((d, idx) => (
                  <div
                    key={d.id}
                    className="flex items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2 text-xs"
                  >
                    <span className="h-6 w-6 rounded-full bg-sky-500 text-white font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="flex-1 font-medium truncate">{d.name}</span>
                    <button
                      onClick={() => reorderStop(idx, -1)}
                      className="p-1 text-slate-400 hover:text-sky-500 cursor-pointer"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => reorderStop(idx, 1)}
                      className="p-1 text-slate-400 hover:text-sky-500 cursor-pointer"
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={async () => {
                        const filtered = trip.destinations
                          .filter((x) => x.id !== d.id)
                          .map((x, i) => ({ ...x, orderIndex: i }));
                        await refreshRoute(filtered);
                      }}
                      className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                      aria-label="Delete stop"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </Card>

            {/* Opt-In Live GPS Tracking */}
            <Card className="p-4 space-y-3 border-cyan-500/30">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Navigation className="h-4 w-4 text-cyan-500" />
                  Opt-In GPS Sharing
                </h3>
                <Badge
                  variant={
                    gpsState === "active"
                      ? "live"
                      : gpsState === "paused"
                      ? "estimated"
                      : "neutral"
                  }
                >
                  {gpsState === "active" ? "Sharing Live" : gpsState === "paused" ? "Paused" : "Off"}
                </Badge>
              </div>

              <div className="flex gap-2">
                {gpsState === "stopped" && (
                  <Button size="sm" className="flex-1" onClick={startTracking}>
                    <Play className="h-3.5 w-3.5" /> Start Sharing
                  </Button>
                )}
                {gpsState === "active" && (
                  <>
                    <Button size="sm" variant="outline" className="flex-1" onClick={pauseTracking}>
                      <Pause className="h-3.5 w-3.5" /> Pause
                    </Button>
                    <Button size="sm" variant="danger" className="flex-1" onClick={stopTracking}>
                      <Square className="h-3.5 w-3.5" /> Stop
                    </Button>
                  </>
                )}
                {gpsState === "paused" && (
                  <>
                    <Button size="sm" className="flex-1" onClick={startTracking}>
                      <Play className="h-3.5 w-3.5" /> Resume
                    </Button>
                    <Button size="sm" variant="danger" className="flex-1" onClick={stopTracking}>
                      <Square className="h-3.5 w-3.5" /> Stop
                    </Button>
                  </>
                )}
              </div>

              {tripLocations.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {tripLocations.map((loc) => (
                    <div
                      key={loc.memberId}
                      className="text-xs rounded-lg bg-cyan-500/10 px-2.5 py-2 flex items-center justify-between"
                    >
                      <span className="font-medium">{loc.displayName}</span>
                      <span className="text-[11px] text-slate-500">
                        {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900/70 p-2.5 text-[11px] text-slate-500 flex items-start gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                <span>
                  Explicit permission required. Sharing is visible only to authorized trip members
                  and stops immediately when you click Stop. Note: mobile browsers throttle or
                  pause background GPS when the screen is locked.
                </span>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
