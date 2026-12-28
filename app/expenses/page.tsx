"use client";

import Link from "next/link";
import { ArrowRight, ReceiptIndianRupee, Users, Wallet } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge, Button, Card, EmptyState } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import { calculateMinimalSettlements, computeMemberBalances } from "@/lib/calculations/expense-split";
import { formatINR } from "@/lib/utils";

export default function GroupExpensesHubPage() {
  const { trips } = useApp();

  const grandTotal = trips.reduce(
    (sum, t) => sum + t.expenses.reduce((s, e) => s + e.amount, 0),
    0
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Group Expenses</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Track shared bills, balances, and minimized settlements across every trip.
            </p>
          </div>
          <Card className="px-4 py-2.5 flex items-center gap-3">
            <Wallet className="h-5 w-5 text-emerald-500" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">Total Logged</p>
              <p className="text-lg font-bold leading-tight">{formatINR(grandTotal)}</p>
            </div>
          </Card>
        </div>

        {trips.length === 0 ? (
          <EmptyState
            icon={<ReceiptIndianRupee className="h-6 w-6" />}
            title="No trips yet"
            description="Create a trip first to add expenses and split costs with friends."
            action={<Link href="/trips/new"><Button>Create New Trip</Button></Link>}
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {trips.map((trip) => {
              const spend = trip.expenses.reduce((s, e) => s + e.amount, 0);
              const balances = computeMemberBalances(trip.members, trip.expenses);
              const transfers = calculateMinimalSettlements(balances);

              return (
                <Card key={trip.id} className="p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-bold">{trip.title}</h2>
                        <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <Users className="h-3.5 w-3.5" />
                          {trip.members.length} members · {trip.expenses.length} expenses
                        </p>
                      </div>
                      <Badge variant={transfers.length ? "estimated" : "live"}>
                        {transfers.length ? `${transfers.length} pending transfer(s)` : "Settled"}
                      </Badge>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 p-3">
                      <div>
                        <p className="text-[11px] text-slate-500">Logged Spend</p>
                        <p className="text-lg font-bold">{formatINR(spend)}</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-500">Per Member Avg</p>
                        <p className="text-lg font-bold text-sky-500">
                          {formatINR(trip.members.length ? spend / trip.members.length : 0)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Link href={`/trips/${trip.id}/expenses`}>
                    <Button className="w-full" variant="outline">
                      Open Expense Ledger & Settlements
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
