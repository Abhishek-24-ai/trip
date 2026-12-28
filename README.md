# TRIPMATE AI

> **Plan Smarter. Travel Together. Spend Better.**

Full-stack AI-powered travel planning, INR budget intelligence, interactive multi-stop mapping, and group expense management platform tailored for India.

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The application works immediately in **Demo Workspace Mode** using free OpenStreetMap (Leaflet + OSRM + Nominatim + Overpass) and Open-Meteo weather with zero API keys required.

## Core Modules & Routes

- `/` — Landing page with interactive map preview & sample split calculator
- `/login` & `/sign-up` — Supabase Auth (with clearly labelled local Demo fallback)
- `/dashboard` — Personalized overview, KPIs, upcoming trips, invitations & saved places
- `/trips` — My Trips directory
- `/trips/new` — 5-step Smart Trip Creation Wizard (multi-stop reordering, vehicle & fuel setup, friends)
- `/trips/[id]` — Overview with live Open-Meteo weather & route legs
- `/trips/[id]/map` — Interactive Leaflet + OSRM map, stop reordering, Fuel/EV/Hotel/Food/Station discovery & opt-in GPS tracking
- `/trips/[id]/budget` — Fuel formula calculator, editable assumptions, food budgeter, Own Car / Rental / Bike / Train / Bus comparison & Recharts visuals
- `/trips/[id]/expenses` — Equal/custom splitting, member balances & minimal-transfer debt simplification
- `/trips/[id]/members` — Roster management & shareable WhatsApp-ready invite link
- `/explore` — India destination explorer powered by OpenStreetMap Overpass
- `/hotels` — Accommodation discovery with filters & outbound provider links
- `/restaurants` — Food discovery & standalone meal budget calculator
- `/expenses` — Cross-trip Group Expenses hub
- `/saved` — Bookmarked places
- `/assistant` — **TripMate Intelligence** (server-side Gemini/OpenAI or grounded local cost engine)
- `/profile` — Traveller preferences & regional language selector (English, Hindi, Kannada, Marathi)
- `/settings` — Transparent Connected Services matrix & Demo reset

## Activating Full Cloud Backend (Supabase)

1. Create a project on [Supabase](https://supabase.com).
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`.
3. Execute `supabase/schema.sql` in the Supabase SQL Editor (creates all tables, indexes, triggers, Row Level Security policies, and Realtime publications).

## Environment Notes & Data Honesty

- Server secrets (`GEMINI_API_KEY`, `OPENAI_API_KEY`, `RAILWAY_API_KEY`, `AMADEUS_CLIENT_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`) are never exposed via `NEXT_PUBLIC_`.
- When live providers are unavailable (IRCTC train availability, hotel room rates, live petrol pump prices), TRIPMATE AI **never fabricates live data** — items are explicitly labelled `Estimated`, `Manual Entry`, or `Demo / Sample`.
- Opt-in GPS tracking requires explicit browser permission and clearly documents mobile background-browser limitations.

## Scripts

- `npm run dev` — Start local development server
- `npm run typecheck` — Run strict TypeScript validation
- `npm run build` — Production build verification
