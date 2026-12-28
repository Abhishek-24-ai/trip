"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type {
  AppNotification,
  Expense,
  LocationUpdate,
  SavedPlace,
  Settlement,
  Trip,
  TripInvitation,
  UserProfile,
} from "@/types";
import {
  DEMO_INVITATIONS,
  DEMO_NOTIFICATIONS,
  DEMO_SAVED_PLACES,
  DEMO_TRIPS,
  DEMO_USER,
} from "@/lib/demo-data";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  fetchSupabaseInvitations,
  fetchSupabaseNotifications,
  fetchSupabaseProfile,
  fetchSupabaseSavedPlaces,
  fetchSupabaseTrips,
  insertSupabaseExpense,
  insertSupabaseTrip,
  updateSupabaseProfile,
  updateSupabaseTripFields,
  upsertSupabaseLocation,
} from "@/lib/supabase/db";
import { uid } from "@/lib/utils";
import { DICTIONARIES, type Dictionary, type SupportedLocale } from "@/lib/i18n";

interface AppContextValue {
  user: UserProfile | null;
  authLoading: boolean;
  isDemoMode: boolean;
  trips: Trip[];
  savedPlaces: SavedPlace[];
  invitations: TripInvitation[];
  notifications: AppNotification[];
  locationUpdates: LocationUpdate[];
  locale: SupportedLocale;
  dict: Dictionary;
  setLocale: (l: SupportedLocale) => void;
  // Auth actions
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (fullName: string, email: string, password: string) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  enterDemoMode: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  // Trip CRUD
  createTrip: (trip: Trip) => Trip;
  updateTrip: (tripId: string, patch: Partial<Trip>) => void;
  deleteTrip: (tripId: string) => void;
  getTripById: (tripId: string) => Trip | undefined;
  // Expenses & Settlements
  addExpense: (tripId: string, expense: Expense) => void;
  deleteExpense: (tripId: string, expenseId: string) => void;
  recordSettlement: (tripId: string, settlement: Settlement) => void;
  // Invitations
  respondInvitation: (invId: string, accept: boolean) => void;
  createInvitation: (tripId: string, email: string, role: "editor" | "member" | "viewer") => TripInvitation;
  // Saved Places
  toggleSavePlace: (place: Omit<SavedPlace, "id" | "userId" | "createdAt">) => void;
  removeSavedPlace: (id: string) => void;
  // Notifications
  markAllNotificationsRead: () => void;
  pushNotification: (n: Omit<AppNotification, "id" | "createdAt" | "isRead">) => void;
  // Opt-in GPS tracking
  upsertLocationUpdate: (loc: LocationUpdate) => void;
  removeLocationUpdate: (tripId: string, memberId: string) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = "tripmate_ai_state_v1";

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const supabaseReady = isSupabaseConfigured();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(!supabaseReady);
  const [trips, setTrips] = useState<Trip[]>(DEMO_TRIPS);
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>(DEMO_SAVED_PLACES);
  const [invitations, setInvitations] = useState<TripInvitation[]>(DEMO_INVITATIONS);
  const [notifications, setNotifications] = useState<AppNotification[]>(DEMO_NOTIFICATIONS);
  const [locationUpdates, setLocationUpdates] = useState<LocationUpdate[]>([]);
  const [locale, setLocaleState] = useState<SupportedLocale>("en");
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.trips) && parsed.trips.length >= 0) setTrips(parsed.trips);
        if (Array.isArray(parsed.savedPlaces)) setSavedPlaces(parsed.savedPlaces);
        if (Array.isArray(parsed.invitations)) setInvitations(parsed.invitations);
        if (Array.isArray(parsed.notifications)) setNotifications(parsed.notifications);
        if (parsed.locale) setLocaleState(parsed.locale);
        if (parsed.demoUser && !supabaseReady) setUser(parsed.demoUser);
      } else if (!supabaseReady) {
        // Default demo session ready for instant exploration
        setUser(DEMO_USER);
      }
    } catch {
      if (!supabaseReady) setUser(DEMO_USER);
    } finally {
      setHydrated(true);
    }

    if (supabaseReady) {
      const supabase = createClient();
      if (supabase) {
        const hydrateFromSupabase = async (uidVal: string, emailVal: string) => {
          const [prof, dbTrips, dbSaved, dbNotifs, dbInvs] = await Promise.all([
            fetchSupabaseProfile(supabase, uidVal),
            fetchSupabaseTrips(supabase),
            fetchSupabaseSavedPlaces(supabase, uidVal),
            fetchSupabaseNotifications(supabase, uidVal),
            fetchSupabaseInvitations(supabase, emailVal),
          ]);
          if (prof) {
            setUser((prev) => (prev ? { ...prev, ...prof } : prev));
          }
          if (dbTrips.length > 0) setTrips(dbTrips);
          if (dbSaved.length > 0) setSavedPlaces(dbSaved);
          if (dbNotifs.length > 0) setNotifications(dbNotifs);
          if (dbInvs.length > 0) setInvitations(dbInvs);
        };

        supabase.auth.getUser().then(({ data }) => {
          if (data.user) {
            const emailVal = data.user.email || "";
            setUser({
              id: data.user.id,
              email: emailVal,
              fullName:
                (data.user.user_metadata?.full_name as string) ||
                emailVal.split("@")[0] ||
                "Traveller",
              avatarUrl: data.user.user_metadata?.avatar_url as string | undefined,
              homeCity: "Belagavi, Karnataka",
              preferredCurrency: "INR",
              preferredDistanceUnit: "km",
              preferredLanguage: "en",
              preferredTransport: "own_car",
              preferredComfort: "balanced",
              dietaryPreference: "Any",
              isDemo: false,
            });
            setIsDemoMode(false);
            void hydrateFromSupabase(data.user.id, emailVal);
          } else {
            setUser(null);
          }
          setAuthLoading(false);
        });

        const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
          if (session?.user) {
            const emailVal = session.user.email || "";
            setUser({
              id: session.user.id,
              email: emailVal,
              fullName:
                (session.user.user_metadata?.full_name as string) ||
                emailVal.split("@")[0] ||
                "Traveller",
              homeCity: "India",
              preferredCurrency: "INR",
              preferredDistanceUnit: "km",
              preferredLanguage: "en",
              preferredTransport: "own_car",
              preferredComfort: "balanced",
              dietaryPreference: "Any",
              isDemo: false,
            });
            setIsDemoMode(false);
            void hydrateFromSupabase(session.user.id, emailVal);
          }
        });

        const rtChannel = supabase
          .channel("tripmate-realtime")
          .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () => {
            void fetchSupabaseTrips(supabase).then((t) => {
              if (t.length > 0) setTrips(t);
            });
          })
          .on("postgres_changes", { event: "*", schema: "public", table: "trip_members" }, () => {
            void fetchSupabaseTrips(supabase).then((t) => {
              if (t.length > 0) setTrips(t);
            });
          })
          .on("postgres_changes", { event: "*", schema: "public", table: "settlements" }, () => {
            void fetchSupabaseTrips(supabase).then((t) => {
              if (t.length > 0) setTrips(t);
            });
          })
          .on(
            "postgres_changes",
            { event: "INSERT", schema: "public", table: "location_updates" },
            (payload) => {
              const row = payload.new as Record<string, unknown>;
              if (row && row.trip_id && row.member_id) {
                setLocationUpdates((prev) => {
                  const nextLoc: LocationUpdate = {
                    id: String(row.id),
                    tripId: String(row.trip_id),
                    memberId: String(row.member_id),
                    displayName: "Group Member",
                    avatarColor: "#06b6d4",
                    lat: Number(row.lat),
                    lng: Number(row.lng),
                    accuracyMeters: row.accuracy_meters ? Number(row.accuracy_meters) : undefined,
                    speedKmh: row.speed_kmh ? Number(row.speed_kmh) : undefined,
                    status: (row.status as LocationUpdate["status"]) || "active",
                    isDemo: false,
                    updatedAt: String(row.updated_at || new Date().toISOString()),
                  };
                  const idx = prev.findIndex(
                    (x) => x.tripId === nextLoc.tripId && x.memberId === nextLoc.memberId
                  );
                  if (idx >= 0) {
                    const copy = [...prev];
                    copy[idx] = nextLoc;
                    return copy;
                  }
                  return [...prev, nextLoc];
                });
              }
            }
          )
          .subscribe();

        return () => {
          sub.subscription.unsubscribe();
          void supabase.removeChannel(rtChannel);
        };
      }
    }
    setAuthLoading(false);
  }, [supabaseReady]);

  // Persist local demo state
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          trips,
          savedPlaces,
          invitations,
          notifications,
          locale,
          demoUser: isDemoMode ? user : undefined,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [hydrated, trips, savedPlaces, invitations, notifications, locale, user, isDemoMode]);

  const setLocale = useCallback((l: SupportedLocale) => {
    setLocaleState(l);
  }, []);

  const pushNotification = useCallback(
    (n: Omit<AppNotification, "id" | "createdAt" | "isRead">) => {
      setNotifications((prev) => [
        { ...n, id: uid("notif"), isRead: false, createdAt: new Date().toISOString() },
        ...prev,
      ]);
    },
    []
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (supabaseReady) {
        const supabase = createClient();
        if (!supabase) return { error: "Supabase client unavailable" };
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { error: error.message };
        return {};
      }
      // Clearly labelled demo mode authentication
      setIsDemoMode(true);
      setUser({
        ...DEMO_USER,
        email: email.trim().toLowerCase(),
        fullName: email.split("@")[0].replace(/[._]/g, " ") || "Demo Traveller",
        isDemo: true,
      });
      return {};
    },
    [supabaseReady]
  );

  const signUp = useCallback(
    async (fullName: string, email: string, password: string) => {
      if (supabaseReady) {
        const supabase = createClient();
        if (!supabase) return { error: "Supabase client unavailable" };
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) return { error: error.message };
        return {};
      }
      setIsDemoMode(true);
      setUser({
        ...DEMO_USER,
        id: uid("usr"),
        fullName: fullName.trim() || "Demo Traveller",
        email: email.trim().toLowerCase(),
        isDemo: true,
      });
      return {};
    },
    [supabaseReady]
  );

  const signInWithGoogle = useCallback(async () => {
    if (!supabaseReady) {
      return {
        error:
          "Google OAuth requires Supabase Auth configuration (NEXT_PUBLIC_SUPABASE_URL & Google provider enabled in Supabase Dashboard). You can continue in Demo Mode instead.",
      };
    }
    const supabase = createClient();
    if (!supabase) return { error: "Supabase client unavailable" };
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) return { error: error.message };
    return {};
  }, [supabaseReady]);

  const resetPassword = useCallback(
    async (email: string) => {
      if (!supabaseReady) {
        return {
          error:
            "Password reset emails require Supabase Auth (NEXT_PUBLIC_SUPABASE_URL). You are currently in Demo Mode.",
        };
      }
      const supabase = createClient();
      if (!supabase) return { error: "Supabase client unavailable" };
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) return { error: error.message };
      return {};
    },
    [supabaseReady]
  );

  const signOut = useCallback(async () => {
    if (supabaseReady) {
      const supabase = createClient();
      if (supabase) await supabase.auth.signOut();
    }
    setUser(null);
  }, [supabaseReady]);

  const enterDemoMode = useCallback(() => {
    setIsDemoMode(true);
    setUser(DEMO_USER);
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setUser((prev) => (prev ? { ...prev, ...patch } : prev));
      if (supabaseReady && user && !user.isDemo) {
        const supabase = createClient();
        if (supabase) void updateSupabaseProfile(supabase, user.id, patch);
      }
    },
    [supabaseReady, user]
  );

  const createTrip = useCallback(
    (trip: Trip) => {
      setTrips((prev) => [trip, ...prev]);
      if (supabaseReady && user && !user.isDemo) {
        const supabase = createClient();
        if (supabase) void insertSupabaseTrip(supabase, trip, user.id);
      }
      pushNotification({
        tripId: trip.id,
        type: "route",
        title: "New trip created",
        body: `"${trip.title}" is ready with ${trip.destinations.length} stop(s).`,
      });
      return trip;
    },
    [pushNotification, supabaseReady, user]
  );

  const updateTrip = useCallback(
    (tripId: string, patch: Partial<Trip>) => {
      setTrips((prev) =>
        prev.map((t) =>
          t.id === tripId ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t
        )
      );
      if (supabaseReady && user && !user.isDemo) {
        const supabase = createClient();
        if (supabase) void updateSupabaseTripFields(supabase, tripId, patch);
      }
    },
    [supabaseReady, user]
  );

  const deleteTrip = useCallback(
    (tripId: string) => {
      setTrips((prev) => prev.filter((t) => t.id !== tripId));
      if (supabaseReady && user && !user.isDemo) {
        const supabase = createClient();
        if (supabase) void supabase.from("trips").delete().eq("id", tripId);
      }
    },
    [supabaseReady, user]
  );

  const getTripById = useCallback(
    (tripId: string) => trips.find((t) => t.id === tripId),
    [trips]
  );

  const addExpense = useCallback(
    (tripId: string, expense: Expense) => {
      setTrips((prev) =>
        prev.map((t) =>
          t.id === tripId
            ? { ...t, expenses: [expense, ...t.expenses], updatedAt: new Date().toISOString() }
            : t
        )
      );
      if (supabaseReady && user && !user.isDemo) {
        const supabase = createClient();
        if (supabase) void insertSupabaseExpense(supabase, tripId, expense, user.id);
      }
      pushNotification({
        tripId,
        type: "expense",
        title: "Expense logged",
        body: `${expense.title} — ₹${Math.round(expense.amount).toLocaleString("en-IN")}`,
      });
    },
    [pushNotification, supabaseReady, user]
  );

  const deleteExpense = useCallback(
    (tripId: string, expenseId: string) => {
      setTrips((prev) =>
        prev.map((t) =>
          t.id === tripId
            ? {
                ...t,
                expenses: t.expenses.filter((e) => e.id !== expenseId),
                updatedAt: new Date().toISOString(),
              }
            : t
        )
      );
      if (supabaseReady && user && !user.isDemo) {
        const supabase = createClient();
        if (supabase) void supabase.from("expenses").delete().eq("id", expenseId);
      }
    },
    [supabaseReady, user]
  );

  const recordSettlement = useCallback(
    (tripId: string, settlement: Settlement) => {
      setTrips((prev) =>
        prev.map((t) =>
          t.id === tripId
            ? { ...t, settlements: [settlement, ...t.settlements], updatedAt: new Date().toISOString() }
            : t
        )
      );
      pushNotification({
        tripId,
        type: "settlement",
        title: "Settlement recorded",
        body: `₹${Math.round(settlement.amount).toLocaleString("en-IN")} marked as ${settlement.status}.`,
      });
    },
    [pushNotification]
  );

  const respondInvitation = useCallback(
    (invId: string, accept: boolean) => {
      setInvitations((prev) =>
        prev.map((inv) =>
          inv.id === invId ? { ...inv, status: accept ? "accepted" : "declined" } : inv
        )
      );
    },
    []
  );

  const createInvitation = useCallback(
    (tripId: string, email: string, role: "editor" | "member" | "viewer"): TripInvitation => {
      const target = trips.find((t) => t.id === tripId);
      const inv: TripInvitation = {
        id: uid("inv"),
        tripId,
        tripTitle: target?.title || "Shared Trip",
        invitedEmail: email.trim(),
        invitedByName: user?.fullName || "Trip Owner",
        role,
        status: "pending",
        token: uid("tok"),
        createdAt: new Date().toISOString(),
      };
      setInvitations((prev) => [inv, ...prev]);
      return inv;
    },
    [trips, user]
  );

  const toggleSavePlace = useCallback(
    (place: Omit<SavedPlace, "id" | "userId" | "createdAt">) => {
      setSavedPlaces((prev) => {
        const exists = prev.find((p) => p.name === place.name && Math.abs(p.lat - place.lat) < 0.005);
        if (exists) return prev.filter((p) => p.id !== exists.id);
        return [
          {
            ...place,
            id: uid("sp"),
            userId: user?.id || DEMO_USER.id,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ];
      });
    },
    [user]
  );

  const removeSavedPlace = useCallback((id: string) => {
    setSavedPlaces((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  const upsertLocationUpdate = useCallback(
    (loc: LocationUpdate) => {
      setLocationUpdates((prev) => {
        const idx = prev.findIndex((x) => x.tripId === loc.tripId && x.memberId === loc.memberId);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = loc;
          return copy;
        }
        return [...prev, loc];
      });
      if (supabaseReady && user && !user.isDemo) {
        const supabase = createClient();
        if (supabase) void upsertSupabaseLocation(supabase, loc, user.id);
      }
    },
    [supabaseReady, user]
  );

  const removeLocationUpdate = useCallback((tripId: string, memberId: string) => {
    setLocationUpdates((prev) =>
      prev.filter((x) => !(x.tripId === tripId && x.memberId === memberId))
    );
  }, []);

  const resetDemoData = useCallback(() => {
    setTrips(DEMO_TRIPS);
    setSavedPlaces(DEMO_SAVED_PLACES);
    setInvitations(DEMO_INVITATIONS);
    setNotifications(DEMO_NOTIFICATIONS);
    setLocationUpdates([]);
    setUser(DEMO_USER);
    setIsDemoMode(true);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        isDemoMode,
        trips,
        savedPlaces,
        invitations,
        notifications,
        locationUpdates,
        locale,
        dict: DICTIONARIES[locale] ?? DICTIONARIES.en,
        setLocale,
        signIn,
        signUp,
        signInWithGoogle,
        resetPassword,
        signOut,
        enterDemoMode,
        updateProfile,
        createTrip,
        updateTrip,
        deleteTrip,
        getTripById,
        addExpense,
        deleteExpense,
        recordSettlement,
        respondInvitation,
        createInvitation,
        toggleSavePlace,
        removeSavedPlace,
        markAllNotificationsRead,
        pushNotification,
        upsertLocationUpdate,
        removeLocationUpdate,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
