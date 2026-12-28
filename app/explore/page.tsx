"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { toast } from "sonner";
import { Bookmark, ExternalLink, Fuel, Hotel, Loader2, Sparkles, UtensilsCrossed, Compass } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaceSearchInput } from "@/components/map/PlaceSearchInput";
import { Badge, Button, Card, DataBadge } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import { fetchNearbyPlacesOSM, type OverpassCategory } from "@/lib/api/places";
import { POPULAR_INDIA_PLACES } from "@/lib/api/maps";
import type { DiscoveryPlace } from "@/types";
import type { MapMarkerItem } from "@/components/map/InteractiveMap";

const InteractiveMap = dynamic(
  () => import("@/components/map/InteractiveMap").then((m) => m.InteractiveMap),
  { ssr: false, loading: () => <div className="h-[460px] rounded-2xl bg-slate-900 animate-pulse" /> }
);

export default function ExplorePage() {
  const { toggleSavePlace, savedPlaces } = useApp();
  const [selected, setSelected] = useState({ name: "Panaji, Goa", lat: 15.4909, lng: 73.8278 });
  const [category, setCategory] = useState<OverpassCategory>("attraction");
  const [places, setPlaces] = useState<DiscoveryPlace[]>([]);
  const [loading, setLoading] = useState(false);

  const searchNearby = async (lat: number, lng: number, cat: OverpassCategory) => {
    setLoading(true);
    setCategory(cat);
    try {
      const items = await fetchNearbyPlacesOSM(lat, lng, cat, 12000);
      setPlaces(items);
      if (items.length === 0) {
        toast.info("OpenStreetMap returned no results nearby — try another category or city.");
      }
    } finally {
      setLoading(false);
    }
  };

  const markers: MapMarkerItem[] = [
    {
      id: "center",
      lat: selected.lat,
      lng: selected.lng,
      title: selected.name,
      subtitle: "Selected exploration hub",
      type: "origin",
    },
    ...places.map((p) => ({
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
          : p.category === "restaurant" || p.category === "cafe"
          ? ("restaurant" as const)
          : ("attraction" as const),
    })),
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Explore India</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Search any destination and discover real attractions, fuel pumps, EV chargers, hotels & restaurants via OpenStreetMap.
            </p>
          </div>
          <DataBadge source="live" />
        </div>

        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-4">
            <Card className="p-4 space-y-3">
              <PlaceSearchInput
                value={selected.name}
                placeholder="Search destination (Goa, Coorg, Hampi, Jaipur...)"
                onSelect={(p) => {
                  setSelected({ name: p.name, lat: p.lat, lng: p.lng });
                  searchNearby(p.lat, p.lng, category);
                }}
              />
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "attraction" as OverpassCategory, label: "Attractions", icon: Compass },
                  { id: "fuel" as OverpassCategory, label: "Fuel", icon: Fuel },
                  { id: "ev_charging" as OverpassCategory, label: "EV Charge", icon: Sparkles },
                  { id: "hotel" as OverpassCategory, label: "Stays", icon: Hotel },
                  { id: "restaurant" as OverpassCategory, label: "Food", icon: UtensilsCrossed },
                ].map((c) => {
                  const Icon = c.icon;
                  return (
                    <Button
                      key={c.id}
                      size="sm"
                      variant={category === c.id ? "default" : "outline"}
                      onClick={() => searchNearby(selected.lat, selected.lng, c.id)}
                    >
                      <Icon className="h-3.5 w-3.5" /> {c.label}
                    </Button>
                  );
                })}
              </div>
              <div className="pt-2 border-t border-[var(--border)]">
                <p className="text-[11px] text-slate-500 mb-2">Popular Indian hubs:</p>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_INDIA_PLACES.slice(0, 8).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setSelected({ name: p.name, lat: p.lat, lng: p.lng });
                        searchNearby(p.lat, p.lng, category);
                      }}
                      className="text-[11px] rounded-full border border-[var(--border)] px-2.5 py-1 hover:border-sky-500 hover:text-sky-500 transition cursor-pointer"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            </Card>

            <Card className="p-4 space-y-3 max-h-[420px] overflow-y-auto">
              <h2 className="text-sm font-bold">Nearby Results ({places.length})</h2>
              {loading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin text-sky-500" />
                  Loading live OpenStreetMap POIs...
                </div>
              ) : places.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  Pick a category button above to fetch live POIs near {selected.name}.
                </p>
              ) : (
                places.map((p) => {
                  const isSaved = savedPlaces.some((sp) => sp.name === p.name);
                  return (
                    <div key={p.id} className="rounded-xl border border-[var(--border)] p-3 text-xs space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-sm">{p.name}</p>
                        <button
                          onClick={() => {
                            toggleSavePlace({
                              name: p.name,
                              category:
                                p.category === "hotel" || p.category === "hostel" || p.category === "guesthouse"
                                  ? "hotel"
                                  : p.category === "restaurant" || p.category === "cafe"
                                  ? "restaurant"
                                  : p.category === "fuel" || p.category === "ev_charging"
                                  ? "fuel"
                                  : "attraction",
                              lat: p.lat,
                              lng: p.lng,
                              address: p.address,
                              provider: p.provider,
                              isDemo: p.source === "demo",
                              externalUrl: p.providerUrl,
                            });
                            toast.success(isSaved ? "Removed bookmark" : "Saved to places!");
                          }}
                          className="p-1 text-slate-400 hover:text-sky-500 cursor-pointer"
                          aria-label="Save place"
                        >
                          <Bookmark className={`h-4 w-4 ${isSaved ? "fill-sky-500 text-sky-500" : ""}`} />
                        </button>
                      </div>
                      <p className="text-slate-500">{p.address}</p>
                      <div className="flex items-center justify-between pt-1">
                        <Badge variant="neutral">{p.distanceKm} km away</Badge>
                        {p.providerUrl && (
                          <a
                            href={p.providerUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-sky-500 hover:underline"
                          >
                            Map <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card className="p-2">
              <InteractiveMap
                center={[selected.lat, selected.lng]}
                zoom={12}
                markers={markers}
                heightClass="h-[580px]"
              />
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
