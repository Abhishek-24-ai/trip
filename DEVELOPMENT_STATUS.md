# TRIPMATE AI — Development Status & Operations Guide

Last Updated: 2026-12-28

## 1. Implementation Status

| Module | Status | Notes |
| --- | --- | --- |
| Design System, Dark/Light Mode, Mobile Responsive Shell | **Complete** | Tailwind v4, midnight navy dark mode, mobile drawer, i18n switcher (`en`, `hi`, `kn`, `mr`) |
| Landing Page (`/`) | **Complete** | Interactive Leaflet map preview, sample group split preview, transparent demo testimonials |
| Auth (`/login`, `/sign-up`, `/auth/callback`, `middleware.ts`) | **Complete** | Supabase Auth (Email/Password, Google OAuth, Password Reset) + clearly labelled Demo Mode fallback |
| Supabase PostgreSQL + Realtime (`supabase/schema.sql`, `lib/supabase/db.ts`) | **Complete (Schema & Client Ready)** | 13 tables + `users` view, RLS policies, Realtime channels for expenses, members, settlements, GPS |
| Trip Creation & Editing (`/trips/new`, `/trips/[id]`) | **Complete** | 5-step wizard (dynamically hides Vehicle/Fuel step for Train/Bus/Other), inline Edit Trip Details |
| Interactive Maps & Route Engine (`/trips/[id]/map`, `/explore`) | **Complete** | Leaflet + OSRM driving routes, alternative routes, stop reordering, Overpass POIs |
| Smart Budget Engine (`/trips/[id]/budget`) | **Complete** | Fuel formula, multiple vehicles support, food budgeter, Recharts visuals, Own Car vs Rental vs Bike vs Train vs Bus |
| Discovery (`/hotels`, `/restaurants`, Fuel/EV) | **Complete** | OpenStreetMap Overpass live POIs + clearly labelled Sample Catalog fallbacks |
| Group Expenses & Members (`/trips/[id]/expenses`, `/trips/[id]/members`, `/expenses`) | **Complete** | Equal/custom split, member balances, minimal repayment optimizer, shareable invite links |
| Opt-In Live GPS Tracking (`/trips/[id]/map`) | **Complete** | Explicit browser permission, Start/Pause/Stop, transparent background-browser limitation notice |
| TripMate Intelligence (`/assistant`, `/api/ai`) | **Complete** | Server-side Gemini / OpenAI integration + deterministic grounded local fallback |
| Automated Unit Tests (`tests/calculations.test.ts`) | **Complete** | Fuel math, multi-vehicle scaling, transport comparison, equal splits & debt simplification |

---

## 2. Missing API Credentials (Required for Full Live Cloud Mode)

The application runs immediately with free OpenStreetMap/OSRM/Overpass/Open-Meteo services and clearly labelled Demo Mode data. Add these environment variables in `.env.local` (or Vercel Project Settings) to switch each service to live production credentials:

| Variable | Purpose | Current Fallback When Missing |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Hosted Auth, PostgreSQL persistence, Realtime sync | Local browser Demo Workspace |
| `GEMINI_API_KEY` (or `OPENAI_API_KEY`) | Generative LLM travel advice in `/api/ai` | Deterministic grounded local trip engine |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` / `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` | Optional Google Maps or Mapbox provider | Free OpenStreetMap + OSRM + Nominatim |
| `RAILWAY_API_BASE_URL` & `RAILWAY_API_KEY` | Live Indian Railways schedules & IRCTC fares | Manual fare entry + labelled baseline estimates |
| `AMADEUS_CLIENT_ID` & `AMADEUS_CLIENT_SECRET` | Live hotel room rates & booking availability | OpenStreetMap Overpass + labelled sample listings |
| `FUEL_PRICE_API_URL` & `FUEL_PRICE_API_KEY` | Live daily city petrol/diesel feed | Editable Indian baseline fuel prices (₹103.50/L default) |

---

## 3. Deployment Instructions (Vercel + Supabase)

1. **Supabase Setup**
   - Create a Supabase project.
   - Open **SQL Editor** and execute `supabase/schema.sql`.
   - Enable Email/Password (and optionally Google OAuth with redirect URL `https://<your-domain>/auth/callback`) in **Authentication → Providers**.
2. **Vercel Deployment**
   - Import the repository into Vercel.
   - Set environment variables from `.env.example` in **Project Settings → Environment Variables**.
   - Build command: `npm run build` | Output: `.next`.
