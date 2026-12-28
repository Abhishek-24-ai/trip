"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  LayoutDashboard,
  Map,
  Compass,
  Hotel,
  UtensilsCrossed,
  Wallet,
  Sparkles,
  User,
  Settings,
  Plus,
  Moon,
  Sun,
  Bell,
  Menu,
  X,
  LogOut,
  Bookmark,
  Globe,
  CheckCheck,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Badge, Button } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import { LOCALE_OPTIONS } from "@/lib/i18n";
import { cn, getInitials } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const {
    user,
    isDemoMode,
    notifications,
    markAllNotificationsRead,
    signOut,
    locale,
    setLocale,
    dict,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const navItems = [
    { href: "/dashboard", label: dict.nav.dashboard, icon: LayoutDashboard },
    { href: "/trips", label: dict.nav.myTrips, icon: Map },
    { href: "/explore", label: dict.nav.explore, icon: Compass },
    { href: "/hotels", label: dict.nav.hotels, icon: Hotel },
    { href: "/restaurants", label: dict.nav.restaurants, icon: UtensilsCrossed },
    { href: "/saved", label: "Saved Places", icon: Bookmark },
    { href: "/expenses", label: dict.nav.groupExpenses, icon: Wallet },
    { href: "/assistant", label: dict.nav.assistant, icon: Sparkles },
    { href: "/profile", label: dict.nav.profile, icon: User },
    { href: "/settings", label: dict.nav.settings, icon: Settings },
  ];

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-4 border-b border-[var(--border)]">
        <Logo showSub />
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="p-3">
        <Link href="/trips/new" onClick={() => setMobileOpen(false)}>
          <Button className="w-full justify-center shadow-sm">
            <Plus className="h-4 w-4" />
            {dict.createNewTrip}
          </Button>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-sky-500/12 text-sky-600 dark:text-sky-400 border border-sky-500/20"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100 border border-transparent"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", active && "text-sky-500")} />
              <span className="truncate">{item.label}</span>
              {item.href === "/assistant" && (
                <span className="ml-auto rounded-full bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-600 dark:text-cyan-400">
                  AI
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[var(--border)] p-3 space-y-2">
        {isDemoMode && (
          <Link
            href="/settings"
            className="block rounded-xl border border-violet-500/25 bg-violet-500/10 p-2.5 text-xs text-violet-700 dark:text-violet-300 hover:bg-violet-500/15 transition"
          >
            <div className="font-semibold flex items-center justify-between">
              <span>Demo Mode Active</span>
              <span className="h-2 w-2 rounded-full bg-violet-400" />
            </div>
            <p className="mt-0.5 opacity-80 text-[11px]">
              Free OSM maps active. Configure Supabase/Gemini in Settings.
            </p>
          </Link>
        )}

        <div className="flex items-center gap-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-xs font-bold text-white">
            {getInitials(user?.fullName || "Guest Traveller")}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
              {user?.fullName || "Demo Traveller"}
            </p>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {user?.email || "demo@tripmate.ai"}
            </p>
          </div>
          <button
            onClick={handleSignOut}
            title="Sign out"
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)] sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col bg-[var(--surface)] border-r border-[var(--border)] shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-[var(--border)] glass px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[var(--border)] hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Currency: <strong className="text-slate-800 dark:text-slate-200">INR (₹)</strong></span>
              <span>·</span>
              <span>Distance: <strong className="text-slate-800 dark:text-slate-200">km</strong></span>
              {isDemoMode && <Badge variant="demo" className="ml-1">Demo Workspace</Badge>}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 relative">
            {/* Language switcher */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setLangOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-label="Select language"
              >
                <Globe className="h-4 w-4" />
              </Button>
              {langOpen && (
                <div className="absolute right-0 mt-2 w-40 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl p-1.5 z-50">
                  {LOCALE_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      onClick={() => {
                        setLocale(opt.code);
                        setLangOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium cursor-pointer",
                        locale === opt.code
                          ? "bg-sky-500/15 text-sky-600 dark:text-sky-400"
                          : "hover:bg-slate-100 dark:hover:bg-slate-800"
                      )}
                    >
                      <span>{opt.native}</span>
                      <span className="opacity-60">{opt.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setLangOpen(false);
                }}
                aria-label="Notifications"
                className="relative"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-cyan-500 ring-2 ring-[var(--surface)]" />
                )}
              </Button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
                    <span className="text-sm font-semibold">Notifications</span>
                    <button
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 text-xs text-sky-500 hover:underline cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border)]">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-center text-slate-500">All caught up!</p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <div
                          key={n.id}
                          className={cn(
                            "px-4 py-3 text-xs",
                            !n.isRead && "bg-sky-500/[0.06]"
                          )}
                        >
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            {n.title}
                          </p>
                          <p className="mt-0.5 text-slate-500 dark:text-slate-400">{n.body}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Theme toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
            >
              <Sun className="h-4 w-4 hidden dark:block" />
              <Moon className="h-4 w-4 block dark:hidden" />
            </Button>

            <Link href="/trips/new" className="hidden sm:inline-flex">
              <Button size="sm">
                <Plus className="h-3.5 w-3.5" />
                New Trip
              </Button>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
