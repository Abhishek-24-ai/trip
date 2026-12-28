"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Fuel,
  Hotel,
  MapPin,
  Navigation,
  ReceiptIndianRupee,
  ShieldCheck,
  Sparkles,
  TrainFront,
  Users,
  UtensilsCrossed,
  CheckCircle2,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Logo } from "@/components/ui/Logo";
import { Badge, Button, Card, DataBadge } from "@/components/ui";
import { SAMPLE_TESTIMONIALS } from "@/lib/demo-data";
import { formatINR } from "@/lib/utils";
import type { MapMarkerItem } from "@/components/map/InteractiveMap";

const InteractiveMap = dynamic(
  () => import("@/components/map/InteractiveMap").then((m) => m.InteractiveMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[380px] w-full rounded-2xl bg-slate-900/90 animate-pulse flex items-center justify-center text-sm text-slate-400">
        Loading interactive map preview...
      </div>
    ),
  }
);

const HERO_MARKERS: MapMarkerItem[] = [
  { id: "h1", lat: 15.8497, lng: 74.4977, title: "Belagavi (Start)", subtitle: "Origin · 0 km", type: "origin" },
  { id: "h2", lat: 15.3144, lng: 74.3143, title: "Dudhsagar Falls", subtitle: "Stop 1 · Scenic detour", type: "destination", orderNumber: 1 },
  { id: "h3", lat: 15.4909, lng: 73.8278, title: "Panaji, Goa", subtitle: "Stop 2 · Stay 1 night", type: "destination", orderNumber: 2 },
  { id: "h4", lat: 15.5553, lng: 73.7517, title: "Baga Beach", subtitle: "Stop 3 · Sunset & cafes", type: "destination", orderNumber: 3 },
  { id: "hf", lat: 15.6500, lng: 74.2200, title: "Highway Fuel Hub (Sample)", subtitle: "Petrol & restrooms", type: "fuel" },
];

const HERO_ROUTE: [number, number][] = [
  [15.8497, 74.4977],
  [15.65, 74.38],
  [15.3144, 74.3143],
  [15.4909, 73.8278],
  [15.5553, 73.7517],
];

export default function LandingPage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Logo />
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <Link href="/explore" className="hover:text-sky-500 transition">Explore</Link>
            <a href="#how-it-works" className="hover:text-sky-500 transition">How it works</a>
            <a href="#features" className="hover:text-sky-500 transition">Features</a>
            <a href="#budget-preview" className="hover:text-sky-500 transition">Budget Engine</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
            >
              <Sun className="h-4 w-4 hidden dark:block" />
              <Moon className="h-4 w-4 block dark:hidden" />
            </Button>
            <Link href="/login">
              <Button variant="ghost" size="sm">Login</Button>
            </Link>
            <Link href="/dashboard">
              <Button size="sm">
                Get Started
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(14,165,233,0.18),transparent_60%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/25 bg-sky-500/10 px-3.5 py-1.5 text-xs font-medium text-sky-600 dark:text-sky-300">
                <Sparkles className="h-3.5 w-3.5" />
                Plan Smarter. Travel Together. Spend Better.
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.08] text-slate-900 dark:text-white">
                Your Entire Trip.{" "}
                <span className="bg-gradient-to-r from-sky-500 to-cyan-400 bg-clip-text text-transparent">
                  Planned Before You Go.
                </span>
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                Discover destinations, calculate travel costs in INR (₹), find affordable stays,
                fuel stops, and manage group expenses in one intelligent platform built for India.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/trips/new">
                  <Button size="lg">
                    Plan Your Trip
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/explore">
                  <Button variant="outline" size="lg">
                    <Compass className="h-4 w-4" />
                    Explore Destinations
                  </Button>
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Real OpenStreetMap Routes
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Accurate INR Fuel Math
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Smart Expense Splitting
                </span>
              </div>
            </motion.div>

            {/* Interactive Map Preview */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="lg:col-span-6 relative"
            >
              <Card className="p-2.5 shadow-2xl shadow-sky-950/20">
                <div className="flex items-center justify-between px-2.5 py-2 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    <span className="text-xs font-semibold">Belagavi → Goa · 3 Days · 5 Friends</span>
                  </div>
                  <DataBadge source="estimated" />
                </div>
                <InteractiveMap
                  markers={HERO_MARKERS}
                  routeGeometry={HERO_ROUTE}
                  heightClass="h-[360px]"
                />
                <div className="grid grid-cols-3 gap-2 pt-2.5 px-1 pb-1">
                  <div className="rounded-xl bg-slate-100 dark:bg-slate-900/80 p-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">Round Trip</p>
                    <p className="text-sm font-bold mt-0.5">317 km</p>
                  </div>
                  <div className="rounded-xl bg-slate-100 dark:bg-slate-900/80 p-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">Est. Fuel + Toll</p>
                    <p className="text-sm font-bold mt-0.5 text-sky-500">{formatINR(2390)}</p>
                  </div>
                  <div className="rounded-xl bg-slate-100 dark:bg-slate-900/80 p-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">Per Person</p>
                    <p className="text-sm font-bold mt-0.5 text-emerald-500">{formatINR(4680)}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-[var(--border)] bg-[var(--surface)]/50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge className="mb-3">How It Works</Badge>
            <h2 className="text-3xl font-bold tracking-tight">From idea to highway in 5 simple steps</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { step: "01", title: "Select Destinations", desc: "Add origin and multiple Indian stops on an interactive map.", icon: MapPin },
              { step: "02", title: "Choose Transport", desc: "Compare own car, rental, bike, train, or Volvo bus side by side.", icon: TrainFront },
              { step: "03", title: "Calculate Budget", desc: "Factor fuel mileage, tolls, stay, food & safety buffer in INR.", icon: Fuel },
              { step: "04", title: "Invite Friends", desc: "Share a trip link and split every bill with minimal repayments.", icon: Users },
              { step: "05", title: "Start Travelling", desc: "Opt-in GPS sharing, nearby fuel/food stops & AI guidance.", icon: Navigation },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} className="p-5 hover:border-sky-500/40 transition">
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-9 w-9 rounded-xl bg-sky-500/12 text-sky-500 flex items-center justify-center">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <span className="font-mono text-xs text-slate-400">{item.step}</span>
                  </div>
                  <h3 className="font-semibold text-sm">{item.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Showcase */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div className="max-w-xl">
            <Badge className="mb-3">Platform Modules</Badge>
            <h2 className="text-3xl font-bold tracking-tight">Everything your group needs in one workspace</h2>
          </div>
          <Link href="/dashboard">
            <Button variant="outline" size="sm">Open Dashboard →</Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { icon: MapPin, title: "Interactive Multi-Stop Maps", desc: "Real Leaflet & OSRM driving routes with stop reordering, distance, ETA, and alternative paths.", badge: "OpenStreetMap" },
            { icon: Fuel, title: "Fuel & EV Station Finder", desc: "Discover nearby petrol pumps & EV charging hubs along your route without fabricated prices.", badge: "Overpass API" },
            { icon: Hotel, title: "Accommodation Discovery", desc: "Filter hotels, hostels & homestays by price tier, rating, distance, and family-friendliness.", badge: "Discovery" },
            { icon: UtensilsCrossed, title: "Food & Meal Budgeter", desc: "Find restaurants near your corridor and customize breakfast, lunch, dinner & snack budgets.", badge: "INR Engine" },
            { icon: ReceiptIndianRupee, title: "Smart Group Splitting", desc: "Equal or custom splits with automatic debt simplification to minimize repayments.", badge: "Realtime Ready" },
            { icon: ShieldCheck, title: "Opt-In GPS & AI Assistant", desc: "Privacy-first location sharing plus TripMate Intelligence grounded in real trip numbers.", badge: "Privacy First" },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <Card key={feat.title} className="p-6 hover:border-sky-500/40 transition group">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-sky-500/15 to-cyan-500/15 text-sky-500 flex items-center justify-center group-hover:scale-105 transition">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge variant="neutral">{feat.badge}</Badge>
                </div>
                <h3 className="text-base font-semibold">{feat.title}</h3>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Budget Preview & Group Travel Section */}
      <section id="budget-preview" className="py-16 border-y border-[var(--border)] bg-[var(--surface)]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <Badge variant="estimated">Transparent Math</Badge>
            <h2 className="text-3xl font-bold tracking-tight">Know every rupee before you start the engine</h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              TRIPMATE AI separates live retrieved data, manual entries, and estimated baselines — so
              your group always knows what is confirmed and what still needs checking.
            </p>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs space-y-1.5">
              <p className="text-slate-400">// Exact fuel & split formula</p>
              <p className="text-sky-600 dark:text-sky-400">Fuel Cost = (Distance ÷ Mileage) × Price/Litre</p>
              <p className="text-indigo-600 dark:text-indigo-400">Road Total = Fuel + Tolls + Parking + Extras</p>
              <p className="text-emerald-600 dark:text-emerald-400">Per Person = Total Trip Cost ÷ Travellers</p>
            </div>
            <Link href="/trips/trip_goa_demo/budget">
              <Button>
                Try Interactive Budget Engine
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Sample Group Split</p>
                <h3 className="text-lg font-bold">Goa Homestay · 5 Friends</h3>
              </div>
              <DataBadge source="demo" />
            </div>
            <div className="rounded-xl bg-sky-500/10 border border-sky-500/20 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-sky-700 dark:text-sky-300">Paid by Arjun</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatINR(5000)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Each friend&apos;s share</p>
                <p className="text-xl font-bold text-sky-500">{formatINR(1000)}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              {[
                { name: "Arjun Deshmukh", status: "Paid ₹5,000 (+₹4,000 owed to him)", ok: true },
                { name: "Rohan Kulkarni", status: "Pending ₹1,000", ok: false },
                { name: "Sneha Patil", status: "Pending ₹1,000", ok: false },
                { name: "Vikram Nair", status: "Pending ₹1,000", ok: false },
                { name: "Ananya Joshi", status: "Pending ₹1,000", ok: false },
              ].map((m) => (
                <div key={m.name} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                  <span className="font-medium">{m.name}</span>
                  <span className={m.ok ? "text-xs text-emerald-500 font-medium" : "text-xs text-amber-500 font-medium"}>
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      {/* Testimonials (Clearly labelled sample/demo) */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <DataBadge source="demo" />
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Built for Indian road trips & student groups</h2>
          <p className="mt-2 text-sm text-slate-500">Illustrative sample feedback shown for product preview.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {SAMPLE_TESTIMONIALS.map((t) => (
            <Card key={t.name} className="p-6 flex flex-col justify-between">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="mt-5 pt-4 border-t border-[var(--border)] flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.route}</p>
                </div>
                <Badge variant="demo">{t.tag}</Badge>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo />
          <p className="text-xs text-slate-500">
            TRIPMATE AI · Plan Smarter. Travel Together. Spend Better. · Made for India (INR ₹ / km)
          </p>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <Link href="/dashboard" className="hover:text-sky-500">Dashboard</Link>
            <Link href="/explore" className="hover:text-sky-500">Explore</Link>
            <Link href="/settings" className="hover:text-sky-500">Integrations</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
