"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Database, Moon, RotateCcw, Server, Sun, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge, Button, Card, DataBadge } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import type { ServiceStatus } from "@/types";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { resetDemoData } = useApp();
  const [services, setServices] = useState<ServiceStatus[]>([]);

  useEffect(() => {
    fetch("/api/services")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.services)) setServices(d.services);
      })
      .catch(() => {});
  }, []);

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings & Integrations</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Transparent status of connected services, API providers, theme, and local demo workspace.
          </p>
        </div>

        {/* Service Connection Matrix */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Server className="h-4.5 w-4.5 text-sky-500" />
              Connected Services & Data Modes
            </h2>
            <Badge variant="neutral">No secrets exposed</Badge>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {services.map((svc) => (
              <div key={svc.id} className="py-3.5 flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-sm">{svc.name}</p>
                    <DataBadge source={svc.mode === "free_open" ? "live" : svc.mode} />
                    {svc.mode === "free_open" && <Badge variant="default">Free Open API</Badge>}
                  </div>
                  <p className="text-xs text-slate-500">{svc.description}</p>
                  <p className="text-[11px] font-mono text-slate-400">Env: {svc.envVar}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Supabase Setup Card */}
        <Card className="p-5 space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Database className="h-4.5 w-4.5 text-emerald-500" />
            Activate Full Supabase Cloud Backend
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Copy <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800">.env.example</code> to{" "}
            <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800">.env.local</code>, add your Supabase URL &amp; anon key, and run{" "}
            <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800">supabase/schema.sql</code> in the Supabase SQL Editor to enable PostgreSQL storage, Row Level Security, Auth, and Realtime updates across all 14 tables.
          </p>
          <div className="rounded-xl bg-slate-950 text-slate-200 p-3 font-mono text-xs overflow-x-auto">
            NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co<br />
            NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key<br />
            GEMINI_API_KEY=your-server-only-gemini-key
          </div>
        </Card>

        {/* Appearance & Demo Reset */}
        <div className="grid sm:grid-cols-2 gap-4">
          <Card className="p-5 space-y-3">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Sun className="h-4 w-4 text-amber-500" /> Appearance
            </h2>
            <p className="text-xs text-slate-500">Switch between crisp daylight mode and deep midnight navy.</p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={theme === "light" ? "default" : "outline"}
                onClick={() => setTheme("light")}
              >
                <Sun className="h-3.5 w-3.5" /> Light
              </Button>
              <Button
                size="sm"
                variant={theme === "dark" ? "default" : "outline"}
                onClick={() => setTheme("dark")}
              >
                <Moon className="h-3.5 w-3.5" /> Dark
              </Button>
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="text-base font-bold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-sky-500" /> Demo Workspace Data
            </h2>
            <p className="text-xs text-slate-500">Restore original sample trips, expenses, and bookmarks.</p>
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                resetDemoData();
                toast.success("Demo workspace data restored!");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
            </Button>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
