"use client";

import React, { useEffect, useRef } from "react";
import type LType from "leaflet";
import { cn } from "@/lib/utils";

export interface MapMarkerItem {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  type:
    | "origin"
    | "destination"
    | "fuel"
    | "ev_charging"
    | "hotel"
    | "restaurant"
    | "attraction"
    | "railway_station"
    | "member";
  orderNumber?: number;
  color?: string;
}

export interface InteractiveMapProps {
  center?: [number, number];
  zoom?: number;
  markers?: MapMarkerItem[];
  routeGeometry?: [number, number][];
  altRoutes?: [number, number][][];
  className?: string;
  heightClass?: string;
  onMapClick?: (lat: number, lng: number) => void;
}

function getMarkerHtml(m: MapMarkerItem): string {
  const palette: Record<MapMarkerItem["type"], { bg: string; glyph: string }> = {
    origin: { bg: "#0f172a", glyph: "S" },
    destination: { bg: "#0284c7", glyph: m.orderNumber ? `${m.orderNumber}` : "D" },
    fuel: { bg: "#ea580c", glyph: "⛽" },
    ev_charging: { bg: "#10b981", glyph: "⚡" },
    hotel: { bg: "#7c3aed", glyph: "H" },
    restaurant: { bg: "#d97706", glyph: "R" },
    attraction: { bg: "#ec4899", glyph: "★" },
    railway_station: { bg: "#2563eb", glyph: "T" },
    member: { bg: m.color || "#06b6d4", glyph: m.title.slice(0, 1).toUpperCase() },
  };
  const cfg = palette[m.type] || palette.destination;
  const size = m.type === "origin" || m.type === "destination" || m.type === "member" ? 32 : 26;
  const ring = m.type === "member" ? "box-shadow:0 0 0 5px rgba(6,182,212,0.28),0 4px 12px rgba(0,0,0,0.35);" : "box-shadow:0 4px 12px rgba(2,6,23,0.35);";

  return `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${m.color || cfg.bg};color:white;border:2.5px solid white;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:${m.type === "destination" || m.type === "origin" ? "12px" : "11px"};${ring}">${cfg.glyph}</div>`;
}

export function InteractiveMap({
  center = [15.65, 74.12],
  zoom = 8,
  markers = [],
  routeGeometry = [],
  altRoutes = [],
  className,
  heightClass = "h-[460px]",
  onMapClick,
}: InteractiveMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const layerGroupRef = useRef<LType.LayerGroup | null>(null);
  const leafletRef = useRef<typeof LType | null>(null);
  const onClickRef = useRef(onMapClick);
  onClickRef.current = onMapClick;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !containerRef.current || mapRef.current) return;
      leafletRef.current = L;

      const map = L.map(containerRef.current, {
        center,
        zoom,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      layerGroupRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;

      map.on("click", (e) => {
        onClickRef.current?.(e.latlng.lat, e.latlng.lng);
      });
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerGroupRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-render markers & routes cleanly when props change
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    const L = leafletRef.current;
    if (!map || !group || !L) return;

    group.clearLayers();
    const boundsPoints: [number, number][] = [];

    // Alternative routes first (underneath)
    altRoutes.forEach((alt) => {
      if (alt.length > 1) {
        L.polyline(alt, {
          color: "#64748b",
          weight: 4,
          opacity: 0.5,
          dashArray: "6 8",
        }).addTo(group);
      }
    });

    // Primary route polyline
    if (routeGeometry.length > 1) {
      L.polyline(routeGeometry, {
        color: "#0ea5e9",
        weight: 6,
        opacity: 0.25,
      }).addTo(group);

      L.polyline(routeGeometry, {
        color: "#0284c7",
        weight: 4,
        opacity: 0.95,
        lineJoin: "round",
      }).addTo(group);

      routeGeometry.forEach((pt) => boundsPoints.push(pt));
    }

    // Markers
    markers.forEach((m) => {
      if (!Number.isFinite(m.lat) || !Number.isFinite(m.lng)) return;
      const icon = L.divIcon({
        html: getMarkerHtml(m),
        className: "tripmate-pin",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -14],
      });
      const marker = L.marker([m.lat, m.lng], { icon }).addTo(group);
      marker.bindPopup(
        `<div style="min-width:160px;font-family:system-ui,sans-serif;">
          <div style="font-weight:700;font-size:13px;color:#0f172a;">${m.title}</div>
          ${m.subtitle ? `<div style="font-size:11px;color:#475569;margin-top:3px;">${m.subtitle}</div>` : ""}
        </div>`
      );
      boundsPoints.push([m.lat, m.lng]);
    });

    if (boundsPoints.length >= 2) {
      const bounds = L.latLngBounds(boundsPoints);
      map.fitBounds(bounds, { padding: [44, 44], maxZoom: 13 });
    } else if (boundsPoints.length === 1) {
      map.setView(boundsPoints[0], Math.max(zoom, 10));
    } else {
      map.setView(center, zoom);
    }
  }, [markers, routeGeometry, altRoutes, center, zoom]);

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-slate-900",
        heightClass,
        className
      )}
    >
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
