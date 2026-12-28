"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Bookmark, ExternalLink, Loader2, MapPin, Star, UtensilsCrossed } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaceSearchInput } from "@/components/map/PlaceSearchInput";
import { Badge, Button, Card, DataBadge, Input, Label } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import { discoverRestaurantsNear, SAMPLE_RESTAURANTS } from "@/lib/api/restaurants";
import { formatINR } from "@/lib/utils";
import type { DiscoveryPlace } from "@/types";

export default function RestaurantsPage() {
  const { toggleSavePlace, savedPlaces } = useApp();
  const [city, setCity] = useState("Goa (Calangute / Panaji)");
  const [items, setItems] = useState<DiscoveryPlace[]>(SAMPLE_RESTAURANTS);
  const [mode, setMode] = useState<"live" | "demo">("demo");
  const [note, setNote] = useState(
    "Showing sample discovery listings with estimated Indian meal ranges. Search a city to query OpenStreetMap."
  );
  const [loading, setLoading] = useState(false);

  // Interactive Food Budget Calculator
  const [breakfast, setBreakfast] = useState(120);
  const [lunch, setLunch] = useState(250);
  const [dinner, setDinner] = useState(320);
  const [snacks, setSnacks] = useState(110);
  const [days, setDays] = useState(3);
  const [travellers, setTravellers] = useState(5);

  const dailyPerPerson = breakfast + lunch + dinner + snacks;
  const totalFood = dailyPerPerson * days * travellers;

  const runSearch = async (lat: number, lng: number, label: string) => {
    setCity(label);
    setLoading(true);
    try {
      const res = await discoverRestaurantsNear(lat, lng, 8000);
      setItems(res.items);
      setMode(res.mode);
      setNote(res.note);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Food & Restaurant Discovery</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Find meal stops near your route and estimate daily group food spend in INR (₹).
            </p>
          </div>
          <DataBadge source={mode} />
        </div>

        {/* Food Budget Estimator */}
        <Card className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                <UtensilsCrossed className="h-4.5 w-4.5 text-amber-500" />
                Food Budget Estimator
              </h2>
              <p className="text-xs text-slate-500">
                Daily food expense × number of days × number of travellers
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Estimated Group Food Total</p>
              <p className="text-2xl font-bold text-amber-500">{formatINR(totalFood)}</p>
              <p className="text-[11px] text-slate-500">{formatINR(dailyPerPerson)} / person / day</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="space-y-1"><Label>Breakfast (₹)</Label><Input type="number" value={breakfast} onChange={(e) => setBreakfast(Number(e.target.value) || 0)} /></div>
            <div className="space-y-1"><Label>Lunch (₹)</Label><Input type="number" value={lunch} onChange={(e) => setLunch(Number(e.target.value) || 0)} /></div>
            <div className="space-y-1"><Label>Dinner (₹)</Label><Input type="number" value={dinner} onChange={(e) => setDinner(Number(e.target.value) || 0)} /></div>
            <div className="space-y-1"><Label>Snacks (₹)</Label><Input type="number" value={snacks} onChange={(e) => setSnacks(Number(e.target.value) || 0)} /></div>
            <div className="space-y-1"><Label>Days</Label><Input type="number" min={1} value={days} onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))} /></div>
            <div className="space-y-1"><Label>Travellers</Label><Input type="number" min={1} value={travellers} onChange={(e) => setTravellers(Math.max(1, Number(e.target.value) || 1))} /></div>
          </div>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="max-w-md">
            <PlaceSearchInput
              value={city}
              placeholder="Search restaurants near city..."
              onSelect={(p) => runSearch(p.lat, p.lng, p.name)}
            />
          </div>
          <p className="text-xs text-slate-500">{note}</p>
        </Card>

        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-sky-500" />
            Searching nearby eateries via OpenStreetMap...
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {items.map((r) => {
              const saved = savedPlaces.some((sp) => sp.name === r.name);
              return (
                <Card key={r.id} className="p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-sm">{r.name}</h3>
                        <p className="text-xs text-slate-500 capitalize">
                          {r.cuisine || r.category}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          toggleSavePlace({
                            name: r.name,
                            category: "restaurant",
                            lat: r.lat,
                            lng: r.lng,
                            address: r.address,
                            rating: r.rating,
                            priceHint: r.priceRange,
                            provider: r.provider,
                            isDemo: r.source === "demo",
                            externalUrl: r.providerUrl,
                          });
                          toast.success(saved ? "Removed bookmark" : "Saved restaurant stop!");
                        }}
                        className="p-1 text-slate-400 hover:text-sky-500 cursor-pointer"
                      >
                        <Bookmark className={`h-4 w-4 ${saved ? "fill-sky-500 text-sky-500" : ""}`} />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {r.address}
                      {r.distanceKm !== undefined && ` · ${r.distanceKm} km`}
                    </p>
                    {r.openingHours && <p className="text-[11px] text-slate-400">Hours: {r.openingHours}</p>}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <DataBadge source={r.source} />
                      {r.rating && (
                        <Badge variant="estimated">
                          <Star className="h-3 w-3 fill-amber-500" /> {r.rating}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="pt-2.5 border-t border-[var(--border)] flex items-center justify-between">
                    <span className="text-xs font-medium text-sky-500">
                      {r.priceRange || "Menu price unavailable"}
                    </span>
                    {r.providerUrl && (
                      <a href={r.providerUrl} target="_blank" rel="noreferrer" className="text-xs inline-flex items-center gap-1 text-slate-500 hover:text-sky-500">
                        Directions <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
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
