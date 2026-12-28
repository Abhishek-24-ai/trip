"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Copy, Link2, Mail, MapPin, Plus, UserMinus, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { TripSubNav } from "@/components/trip/TripSubNav";
import { Badge, Button, Card, EmptyState, Input, Label, Select } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import { AVATAR_COLORS, getInitials, uid } from "@/lib/utils";

export default function TripMembersPage() {
  const { id } = useParams<{ id: string }>();
  const { getTripById, updateTrip, createInvitation } = useApp();
  const trip = getTripById(id);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"editor" | "member" | "viewer">("member");

  if (!trip) {
    return (
      <AppShell>
        <EmptyState
          icon={<MapPin className="h-6 w-6" />}
          title="Trip not found"
          description="Could not load members for this trip."
          action={<Link href="/trips"><Button>Back to Trips</Button></Link>}
        />
      </AppShell>
    );
  }

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/trips/${trip.id}?invite=${trip.inviteCode}`
      : `https://tripmate.ai/trips/${trip.id}?invite=${trip.inviteCode}`;

  const copyInvite = () => {
    navigator.clipboard?.writeText(shareUrl);
    toast.success("Shareable invitation link copied!");
  };

  const addMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a member name.");
      return;
    }
    const newMem = {
      id: uid("mem"),
      tripId: trip.id,
      displayName: name.trim(),
      email: email.trim() || undefined,
      role,
      status: "accepted" as const,
      avatarColor: AVATAR_COLORS[trip.members.length % AVATAR_COLORS.length],
      joinedAt: new Date().toISOString(),
    };
    updateTrip(trip.id, {
      members: [...trip.members, newMem],
      travellersCount: Math.max(trip.travellersCount, trip.members.length + 1),
    });
    if (email.trim()) {
      createInvitation(trip.id, email.trim(), role);
    }
    setName("");
    setEmail("");
    toast.success(`Added ${newMem.displayName} to the trip!`);
  };

  const removeMember = (memberId: string) => {
    if (trip.members.length <= 1) {
      toast.error("A trip must have at least one member.");
      return;
    }
    updateTrip(trip.id, { members: trip.members.filter((m) => m.id !== memberId) });
    toast.info("Member removed from roster.");
  };

  return (
    <AppShell>
      <TripSubNav trip={trip} />

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Users className="h-4.5 w-4.5 text-sky-500" />
                Trip Members ({trip.members.length})
              </h2>
              <Badge variant="neutral">Code: {trip.inviteCode}</Badge>
            </div>

            <div className="space-y-2.5">
              {trip.members.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] px-3.5 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="h-10 w-10 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: m.avatarColor }}
                    >
                      {getInitials(m.displayName)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{m.displayName}</p>
                      <p className="text-xs text-slate-500 truncate">{m.email || "Added directly"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={m.role === "owner" ? "default" : "neutral"} className="capitalize">
                      {m.role}
                    </Badge>
                    {m.role !== "owner" && (
                      <button
                        onClick={() => removeMember(m.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                        aria-label="Remove member"
                      >
                        <UserMinus className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <Card className="p-5 space-y-3">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Link2 className="h-4.5 w-4.5 text-cyan-500" />
              Shareable Invitation Link
            </h2>
            <p className="text-xs text-slate-500">
              Share this link on WhatsApp so friends can view and collaborate on this trip.
            </p>
            <div className="flex gap-2">
              <Input readOnly value={shareUrl} className="font-mono text-xs" />
              <Button variant="secondary" onClick={copyInvite}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </Card>

          <Card className="p-5 space-y-4">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Plus className="h-4.5 w-4.5 text-sky-500" />
              Add / Invite Friend
            </h2>
            <form onSubmit={addMember} className="space-y-3">
              <div className="space-y-1">
                <Label>Friend&apos;s Name</Label>
                <Input
                  placeholder="e.g., Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Email Address (optional)</Label>
                <div className="relative">
                  <Mail className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="email"
                    placeholder="rahul@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Role</Label>
                <Select value={role} onChange={(e) => setRole(e.target.value as "editor" | "member" | "viewer")}>
                  <option value="editor">Editor (edit trip & add expenses)</option>
                  <option value="member">Member (add expenses & share GPS)</option>
                  <option value="viewer">Viewer (read-only)</option>
                </Select>
              </div>
              <Button type="submit" className="w-full">
                Add Member to Trip
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
