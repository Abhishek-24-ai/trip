"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Save, User } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button, Card, DataBadge, Input, Label, Select } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import { LOCALE_OPTIONS, type SupportedLocale } from "@/lib/i18n";
import { getInitials } from "@/lib/utils";
import type { ComfortLevel, TransportMode } from "@/types";

export default function ProfilePage() {
  const { user, updateProfile, locale, setLocale, isDemoMode } = useApp();
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [homeCity, setHomeCity] = useState(user?.homeCity || "Belagavi, Karnataka");
  const [phone, setPhone] = useState(user?.phone || "");
  const [diet, setDiet] = useState(user?.dietaryPreference || "Both Veg & Non-Veg");
  const [transport, setTransport] = useState<TransportMode>(user?.preferredTransport || "own_car");
  const [comfort, setComfort] = useState<ComfortLevel>(user?.preferredComfort || "balanced");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName,
      homeCity,
      phone,
      dietaryPreference: diet,
      preferredTransport: transport,
      preferredComfort: comfort,
      preferredLanguage: locale,
    });
    toast.success("Profile preferences updated!");
  };

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
            <p className="text-sm text-slate-500">Manage your travel identity and defaults.</p>
          </div>
          {isDemoMode && <DataBadge source="demo" />}
        </div>

        <Card className="p-6">
          <div className="flex items-center gap-4 pb-6 mb-6 border-b border-[var(--border)]">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white text-xl font-bold flex items-center justify-center shadow-lg">
              {getInitials(fullName || user?.fullName || "TM")}
            </div>
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2">
                {fullName || user?.fullName || "Traveller"}
              </h2>
              <p className="text-sm text-slate-500">{user?.email || "demo@tripmate.ai"}</p>
              <p className="text-xs text-sky-500 mt-0.5 flex items-center gap-1">
                <User className="h-3 w-3" /> Currency: INR (₹) · Distance: Kilometres
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Home City</Label>
                <Input value={homeCity} onChange={(e) => setHomeCity(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Phone (optional)</Label>
                <Input value={phone} placeholder="+91 98XXXXXX00" onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Dietary Preference</Label>
                <Input value={diet} onChange={(e) => setDiet(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Preferred Transport</Label>
                <Select value={transport} onChange={(e) => setTransport(e.target.value as TransportMode)}>
                  <option value="own_car">Own Car</option>
                  <option value="rental_car">Rental Car</option>
                  <option value="bike">Bike</option>
                  <option value="train">Train</option>
                  <option value="bus">Bus</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Comfort Level</Label>
                <Select value={comfort} onChange={(e) => setComfort(e.target.value as ComfortLevel)}>
                  <option value="saver">Saver</option>
                  <option value="balanced">Balanced</option>
                  <option value="comfort">Comfort</option>
                  <option value="premium">Premium</option>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Interface Language (ready for regional expansion)</Label>
                <Select value={locale} onChange={(e) => setLocale(e.target.value as SupportedLocale)}>
                  {LOCALE_OPTIONS.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.native} ({l.label})
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="pt-3 flex justify-end">
              <Button type="submit">
                <Save className="h-4 w-4" /> Save Preferences
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
