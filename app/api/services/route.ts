import { NextResponse } from "next/server";
import type { ServiceStatus } from "@/types";

export async function GET() {
  const hasSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  const hasGoogleMaps = Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);
  const hasMapbox = Boolean(process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  const hasRailway = Boolean(process.env.RAILWAY_API_BASE_URL && process.env.RAILWAY_API_KEY);
  const hasAmadeus = Boolean(process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET);
  const hasFuelApi = Boolean(process.env.FUEL_PRICE_API_URL && process.env.FUEL_PRICE_API_KEY);

  const services: ServiceStatus[] = [
    {
      id: "supabase",
      name: "Supabase Auth, PostgreSQL & Realtime",
      category: "core",
      connected: hasSupabase,
      mode: hasSupabase ? "live" : "demo",
      description: hasSupabase
        ? "Connected to hosted Supabase backend with Row Level Security."
        : "Running with local browser persistence in Demo Mode. Configure keys + run supabase/schema.sql to activate cloud sync.",
      envVar: "NEXT_PUBLIC_SUPABASE_URL",
    },
    {
      id: "maps",
      name: "Interactive Maps & Routing",
      category: "maps",
      connected: true,
      mode: hasGoogleMaps || hasMapbox ? "live" : "free_open",
      description: hasGoogleMaps
        ? "Google Maps provider key detected."
        : hasMapbox
        ? "Mapbox token detected."
        : "Using OpenStreetMap (Leaflet) + OSRM driving routes + Nominatim geocoding (free, zero key required).",
      envVar: "NEXT_PUBLIC_MAP_PROVIDER",
    },
    {
      id: "overpass",
      name: "Nearby Fuel, EV, Hotels & Restaurants",
      category: "maps",
      connected: true,
      mode: "free_open",
      description: "Live POI discovery powered by OpenStreetMap Overpass API with clearly labelled sample fallbacks.",
      envVar: "Built-in (no key required)",
    },
    {
      id: "weather",
      name: "Live Weather",
      category: "data",
      connected: true,
      mode: "free_open",
      description: "Current weather conditions powered by Open-Meteo (free, no key required).",
      envVar: "Built-in (no key required)",
    },
    {
      id: "ai",
      name: "TripMate Intelligence (LLM)",
      category: "ai",
      connected: hasGemini || hasOpenAI,
      mode: hasGemini || hasOpenAI ? "live" : "demo",
      description: hasGemini
        ? "Gemini API configured server-side."
        : hasOpenAI
        ? "OpenAI-compatible API configured server-side."
        : "Running deterministic grounded advisor based on your trip calculations. Add GEMINI_API_KEY to enable full LLM responses.",
      envVar: "GEMINI_API_KEY",
    },
    {
      id: "railway",
      name: "Indian Railways Live Fares",
      category: "data",
      connected: hasRailway,
      mode: hasRailway ? "live" : "demo",
      description: hasRailway
        ? "Live railway API configured."
        : "Not connected — train fares allow manual entry and are never fabricated as live IRCTC data.",
      envVar: "RAILWAY_API_BASE_URL",
    },
    {
      id: "hotels_api",
      name: "Live Hotel Pricing & Availability",
      category: "data",
      connected: hasAmadeus,
      mode: hasAmadeus ? "live" : "demo",
      description: hasAmadeus
        ? "Amadeus hotel API configured."
        : "Discovery listings use OpenStreetMap & clearly labelled sample data with outbound booking links.",
      envVar: "AMADEUS_CLIENT_ID",
    },
    {
      id: "fuel_api",
      name: "Live Daily Fuel Price Feed",
      category: "data",
      connected: hasFuelApi,
      mode: hasFuelApi ? "live" : "demo",
      description: hasFuelApi
        ? "Live fuel price API configured."
        : "Uses editable Indian city baseline fuel prices (₹103.50/L petrol default) clearly marked as estimates.",
      envVar: "FUEL_PRICE_API_URL",
    },
  ];

  return NextResponse.json({ services });
}
