"use client";

import Link from "next/link";
import { Bookmark, ExternalLink, MapPin, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { Badge, Button, Card, DataBadge, EmptyState } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";

export default function SavedPlacesPage() {
  const { savedPlaces, removeSavedPlace } = useApp();

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Saved Places</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Bookmarked destinations, stays, restaurants, and fuel stops across your trips.
          </p>
        </div>

        {savedPlaces.length === 0 ? (
          <EmptyState
            icon={<Bookmark className="h-6 w-6" />}
            title="No saved places yet"
            description="Explore destinations, hotels, or restaurants and tap the bookmark icon to keep them here."
            action={<Link href="/explore"><Button>Explore Destinations</Button></Link>}
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedPlaces.map((sp) => (
              <Card key={sp.id} className="p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm">{sp.name}</h3>
                    <button
                      onClick={() => {
                        removeSavedPlace(sp.id);
                        toast.info("Removed bookmark");
                      }}
                      className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                      aria-label="Remove saved place"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {sp.address || `${sp.lat.toFixed(3)}, ${sp.lng.toFixed(3)}`}
                  </p>
                  <div className="flex items-center gap-1.5 pt-1">
                    <Badge variant="neutral" className="capitalize">{sp.category}</Badge>
                    <DataBadge source={sp.isDemo ? "demo" : "live"} />
                  </div>
                </div>
                <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between text-xs">
                  <span className="text-sky-500 font-medium">{sp.priceHint || sp.provider}</span>
                  {sp.externalUrl && (
                    <a href={sp.externalUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-slate-500 hover:text-sky-500">
                      Open <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
