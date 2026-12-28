"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Plus,
  ReceiptIndianRupee,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { TripSubNav } from "@/components/trip/TripSubNav";
import { Badge, Button, Card, EmptyState, Input, Label, Select } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import {
  buildEqualParticipants,
  calculateMinimalSettlements,
  computeMemberBalances,
} from "@/lib/calculations/expense-split";
import { CATEGORY_META, formatINR, getInitials, uid } from "@/lib/utils";
import type { ExpenseCategory } from "@/types";

export default function TripExpensesPage() {
  const { id } = useParams<{ id: string }>();
  const { getTripById, addExpense, deleteExpense, recordSettlement } = useApp();
  const trip = getTripById(id);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("food");
  const [paidBy, setPaidBy] = useState(trip?.members[0]?.id || "");
  const [selectedIds, setSelectedIds] = useState<string[]>(
    trip?.members.map((m) => m.id) || []
  );
  const [splitType, setSplitType] = useState<"equal" | "custom">("equal");
  const [customShares, setCustomShares] = useState<Record<string, string>>({});

  if (!trip) {
    return (
      <AppShell>
        <EmptyState
          icon={<MapPin className="h-6 w-6" />}
          title="Trip not found"
          description="Could not load expenses for this trip."
          action={<Link href="/trips"><Button>Back to Trips</Button></Link>}
        />
      </AppShell>
    );
  }

  const effectivePaidBy = paidBy || trip.members[0]?.id || "";
  const effectiveSelected = selectedIds.length ? selectedIds : trip.members.map((m) => m.id);

  const balances = computeMemberBalances(trip.members, trip.expenses);
  const settlements = calculateMinimalSettlements(balances);
  const totalSpend = trip.expenses.reduce((s, e) => s + e.amount, 0);

  const toggleParticipant = (memberId: string) => {
    setSelectedIds((prev) => {
      const base = prev.length ? prev : trip.members.map((m) => m.id);
      if (base.includes(memberId)) {
        if (base.length <= 1) return base;
        return base.filter((x) => x !== memberId);
      }
      return [...base, memberId];
    });
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(amount);
    if (!title.trim() || !Number.isFinite(numeric) || numeric <= 0) {
      toast.error("Enter a valid expense description and amount in INR.");
      return;
    }

    let participants = buildEqualParticipants(numeric, effectiveSelected);
    if (splitType === "custom") {
      const customList = effectiveSelected.map((mid) => ({
        memberId: mid,
        shareAmount: Math.max(0, parseFloat(customShares[mid] || "0") || 0),
        isSettled: false,
      }));
      const customSum = customList.reduce((s, p) => s + p.shareAmount, 0);
      if (Math.abs(customSum - numeric) > 2) {
        toast.error(
          `Custom split total (${formatINR(customSum)}) must match expense amount (${formatINR(numeric)}).`
        );
        return;
      }
      participants = customList;
    }

    addExpense(trip.id, {
      id: uid("exp"),
      tripId: trip.id,
      title: title.trim(),
      category,
      amount: numeric,
      currency: "INR",
      paidByMemberId: effectivePaidBy,
      splitType,
      participants,
      expenseDate: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    });

    setTitle("");
    setAmount("");
    setCustomShares({});
    toast.success(`Added ${formatINR(numeric)} expense & recalculated splits!`);
  };

  return (
    <AppShell>
      <TripSubNav trip={trip} />

      <div className="space-y-6">
        {/* Top Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="p-4">
            <p className="text-xs text-slate-500">Total Group Spend</p>
            <p className="text-2xl font-bold mt-1">{formatINR(totalSpend)}</p>
            <p className="text-[11px] text-slate-500 mt-1">{trip.expenses.length} recorded expenses</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500">Average Share / Member</p>
            <p className="text-2xl font-bold mt-1 text-sky-500">
              {formatINR(trip.members.length ? totalSpend / trip.members.length : 0)}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">{trip.members.length} group members</p>
          </Card>
          <Card className="p-4 col-span-2 lg:col-span-1">
            <p className="text-xs text-slate-500">Repayments Needed</p>
            <p className="text-2xl font-bold mt-1 text-amber-500">{settlements.length}</p>
            <p className="text-[11px] text-slate-500 mt-1">Optimized minimum transfers</p>
          </Card>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Add Expense Form */}
          <Card className="lg:col-span-5 p-5 space-y-4">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Plus className="h-4.5 w-4.5 text-sky-500" />
              Add Group Expense
            </h2>
            <form onSubmit={handleAdd} className="space-y-3.5">
              <div className="space-y-1">
                <Label>Description</Label>
                <Input
                  placeholder="e.g., Hotel booking, Highway petrol, Dinner"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Amount (INR ₹)</Label>
                  <Input
                    type="number"
                    placeholder="5000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Category</Label>
                  <Select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
                    {Object.entries(CATEGORY_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Who Paid?</Label>
                  <Select value={effectivePaidBy} onChange={(e) => setPaidBy(e.target.value)}>
                    {trip.members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.displayName}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Split Type</Label>
                  <Select
                    value={splitType}
                    onChange={(e) => setSplitType(e.target.value as "equal" | "custom")}
                  >
                    <option value="equal">Equal Split</option>
                    <option value="custom">Custom Amounts</option>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Participating Members</Label>
                <div className="space-y-1.5">
                  {trip.members.map((m) => {
                    const checked = effectiveSelected.includes(m.id);
                    return (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] px-3 py-2 text-xs"
                      >
                        <label className="flex items-center gap-2 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleParticipant(m.id)}
                            className="accent-sky-500"
                          />
                          <span className="font-medium">{m.displayName}</span>
                        </label>
                        {splitType === "custom" && checked && (
                          <Input
                            type="number"
                            placeholder="₹"
                            className="h-7 w-24 text-xs"
                            value={customShares[m.id] || ""}
                            onChange={(e) =>
                              setCustomShares((prev) => ({ ...prev, [m.id]: e.target.value }))
                            }
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <Button type="submit" className="w-full">
                Add & Split Expense
              </Button>
            </form>
          </Card>

          {/* Balances & Settlements + Expense Feed */}
          <div className="lg:col-span-7 space-y-5">
            {/* Minimal Settlements */}
            <Card className="p-5 space-y-3">
              <h2 className="text-base font-bold">Settlement Summary (Minimal Transfers)</h2>
              {settlements.length === 0 ? (
                <p className="text-xs text-emerald-500 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> Everyone is settled up!
                </p>
              ) : (
                <div className="space-y-2">
                  {settlements.map((s, idx) => (
                    <div
                      key={`${s.fromMemberId}_${s.toMemberId}_${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-slate-50/70 dark:bg-slate-900/60 px-3.5 py-2.5 text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{s.fromName}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                        <span className="font-semibold text-sky-500">{s.toName}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold">{formatINR(s.amount)}</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            recordSettlement(trip.id, {
                              id: uid("set"),
                              tripId: trip.id,
                              fromMemberId: s.fromMemberId,
                              toMemberId: s.toMemberId,
                              amount: s.amount,
                              status: "paid",
                              settledAt: new Date().toISOString(),
                            });
                            toast.success(`Recorded ${formatINR(s.amount)} repayment note.`);
                          }}
                        >
                          Mark Paid
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Member Balances */}
            <Card className="p-5 space-y-3">
              <h2 className="text-base font-bold">Member Balances</h2>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {balances.map((b) => (
                  <div
                    key={b.memberId}
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="h-8 w-8 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: b.avatarColor }}
                      >
                        {getInitials(b.displayName)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{b.displayName}</p>
                        <p className="text-[11px] text-slate-500">
                          Paid {formatINR(b.paid)} · Share {formatINR(b.owed)}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={
                        b.netBalance > 1 ? "live" : b.netBalance < -1 ? "danger" : "neutral"
                      }
                    >
                      {b.netBalance > 1
                        ? `+${formatINR(b.netBalance)}`
                        : b.netBalance < -1
                        ? `-${formatINR(Math.abs(b.netBalance))}`
                        : "Settled"}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>

            {/* Expense List */}
            <Card className="p-5 space-y-3">
              <h2 className="text-base font-bold">All Expenses</h2>
              {trip.expenses.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No expenses logged yet. Add your first bill on the left.
                </p>
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {trip.expenses.map((exp) => {
                    const payer = trip.members.find((m) => m.id === exp.paidByMemberId);
                    const meta = CATEGORY_META[exp.category] || CATEGORY_META.other;
                    return (
                      <div key={exp.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-9 w-9 rounded-xl bg-sky-500/12 text-sky-500 flex items-center justify-center shrink-0">
                            <ReceiptIndianRupee className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">{exp.title}</p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[11px] text-slate-500">
                              <span className={`px-1.5 py-0.5 rounded-full ${meta.bgClass}`}>
                                {meta.label}
                              </span>
                              <span>Paid by {payer?.displayName || "Member"}</span>
                              <span>·</span>
                              <span className="capitalize">{exp.splitType} ({exp.participants.length})</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <p className="text-sm font-bold">{formatINR(exp.amount)}</p>
                          <button
                            onClick={() => {
                              deleteExpense(trip.id, exp.id);
                              toast.info("Expense removed");
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                            aria-label="Delete expense"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
