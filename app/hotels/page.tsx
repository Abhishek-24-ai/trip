"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Bookmark, ExternalLink, Hotel, Loader2, MapPin, Star } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaceSearchInput } from "@/components/map/PlaceSearchInput";
import { Badge, Button, Card, DataBadge, Select } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import { discoverHotelsNear, SAMPLE_HOTEL_LISTINGS } from "@/lib/api/hotels";
import { formatINR } from "@/lib/utils";
import type { DiscoveryPlace } from "@/types";

export default function HotelsPage() {
  const { toggleSavePlace, savedPlaces } = useApp();
  const [city, setCity] = useState("Goa (Panaji / Baga)");
  const [items, setItems] = useState<DiscoveryPlace[]>(SAMPLE_HOTEL_LISTINGS);
  const [mode, setMode] = useState<"live" | "demo">("demo");
  const [note, setNote] = useState(
    "Showing clearly labelled sample discovery listings. Search any city to fetch live OpenStreetMap accommodation locations."
  );
  const [loading, setLoading] = useState(false);

  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [familyOnly, setFamilyOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"distance" | "price" | "rating">("price");

  const runSearch = async (lat: number, lng: number, label: string) => {
    setCity(label);
    setLoading(true);
    try {
      const res = await discoverHotelsNear(lat, lng, 12000);
      setItems(res.items);
      setMode(res.mode);
      setNote(res.note);
    } finally {
      setLoading(false);
    }
  };

  const filtered = items
    .filter((h) => (typeFilter === "all" ? true : h.category === typeFilter))
    .filter((h) => (familyOnly ? h.familyFriendly !== false : true))
    .sort((a, b) => {
      if (sortBy === "price") return (a.pricePerNight ?? 99999) - (b.pricePerNight ?? 99999);
      if (sortBy === "rating") return (b.rating ?? 0) - (a.rating ?? 0);
      return (a.distanceKm ?? 999) - (b.distanceKm ?? 999);
    });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Hotel & Accommodation Finder</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Discover budget hotels, hostels & homestays near your trip destination.
            </p>
          </div>
          <DataBadge source={mode} />
        </div>

        <Card className="p-4 space-y-3">
          <div className="grid md:grid-cols-12 gap-3">
            <div className="md:col-span-5">
              <PlaceSearchInput
                value={city}
                placeholder="Search city or destination..."
                onSelect={(p) => runSearch(p.lat, p.lng, p.name)}
              />
            </div>
            <div className="md:col-span-3">
              <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="all">All Stay Types</option>
                <option value="hotel">Hotel</option>
                <option value="hostel">Hostel / Dorm</option>
                <option value="guesthouse">Guesthouse / Homestay</option>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Select value={sortBy} onChange={(e) => setSortBy(e.target.value as "distance" | "price" | "rating")}>
                <option value="price">Lowest Price</option>
                <option value="rating">Highest Rating</option>
                <option value="distance">Nearest First</option>
              </Select>
            </div>
            <label className="md:col-span-2 flex items-center gap-2 text-xs font-medium cursor-pointer px-2">
              <input
                type="checkbox"
                checked={familyOnly}
                onChange={(e) => setFamilyOnly(e.target.checked)}
                className="accent-sky-500"
              />
              Family-friendly
            </label>
          </div>
          <p className="text-xs text-slate-500">{note}</p>
        </Card>

        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-sky-500" />
            Searching OpenStreetMap stays near {city}...
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((h) => {
              const saved = savedPlaces.some((sp) => sp.name === h.name);
              return (
                <Card key={h.id} className="overflow-hidden flex flex-col hover:border-sky-500/40 transition">
                  <div className="h-40 bg-gradient-to-br from-slate-800 via-sky-950 to-indigo-950 relative">
                    {h.imageUrl ? (
                      <img src={h.imageUrl} alt={h.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-400">
                        <Hotel className="h-10 w-10 opacity-40" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <DataBadge source={h.source} />
                    </div>
                    <button
                      onClick={() => {
                        toggleSavePlace({
                          name: h.name,
                          category: "hotel",
                          lat: h.lat,
                          lng: h.lng,
                          address: h.address,
                          rating: h.rating,
                          priceHint: h.priceRange,
                          provider: h.provider,
                          isDemo: h.source === "demo",
                          externalUrl: h.providerUrl,
                        });
                        toast.success(saved ? "Removed from saved places" : "Saved stay!");
                      }}
                      className="absolute top-3 right-3 h-8 w-8 rounded-full bg-slate-950/60 text-white flex items-center justify-center hover:bg-slate-900 cursor-pointer"
                      aria-label="Bookmark stay"
                    >
                      <Bookmark className={`h-4 w-4 ${saved ? "fill-sky-400 text-sky-400" : ""}`} />
                    </button>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-sm">{h.name}</h3>
                        {h.rating && (
                          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-500 shrink-0">
                            <Star className="h-3.5 w-3.5 fill-amber-500" />
                            {h.rating}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {h.address}
                        {h.distanceKm !== undefined && ` · ${h.distanceKm} km`}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        <Badge variant="neutral" className="capitalize">{h.category}</Badge>
                        {h.amenities?.slice(0, 3).map((a) => (
                          <Badge key={a} variant="default">{a}</Badge>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                      <div>
                        {h.pricePerNight ? (
                          <>
                            <p className="text-base font-bold text-sky-500">
                              {formatINR(h.pricePerNight)}
                              <span className="text-xs font-normal text-slate-500">/night</span>
                            </p>
                            <p className="text-[10px] text-slate-400">Sample estimate only</p>
                          </>
                        ) : (
                          <p className="text-xs text-slate-500">Check provider for live rates</p>
                        )}
                      </div>
                      {h.providerUrl && (
                        <a href={h.providerUrl} target="_blank" rel="noreferrer">
                          <Button size="sm" variant="outline">
                            Provider <ExternalLink className="h-3.5 w-3.5" />
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
