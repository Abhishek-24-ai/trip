import type { Expense, TripMember } from "@/types";

export interface MemberBalance {
  memberId: string;
  displayName: string;
  avatarColor: string;
  paid: number;
  owed: number;
  netBalance: number; // positive = should receive, negative = owes
}

export interface SettlementTransfer {
  fromMemberId: string;
  fromName: string;
  toMemberId: string;
  toName: string;
  amount: number;
}

export function buildEqualParticipants(
  amount: number,
  memberIds: string[]
): { memberId: string; shareAmount: number; isSettled: boolean }[] {
  const count = memberIds.length;
  if (count === 0) return [];
  const baseShare = Math.floor((amount / count) * 100) / 100;
  let remainder = Math.round((amount - baseShare * count) * 100) / 100;

  return memberIds.map((memberId, index) => {
    const extra = index === 0 ? remainder : 0;
    return {
      memberId,
      shareAmount: Math.round((baseShare + extra) * 100) / 100,
      isSettled: false,
    };
  });
}

export function computeMemberBalances(
  members: TripMember[],
  expenses: Expense[]
): MemberBalance[] {
  const balanceMap = new Map<string, MemberBalance>();
  for (const m of members) {
    balanceMap.set(m.id, {
      memberId: m.id,
      displayName: m.displayName,
      avatarColor: m.avatarColor,
      paid: 0,
      owed: 0,
      netBalance: 0,
    });
  }

  for (const exp of expenses) {
    const payer = balanceMap.get(exp.paidByMemberId);
    if (payer) payer.paid += exp.amount;

    for (const p of exp.participants) {
      const target = balanceMap.get(p.memberId);
      if (target) target.owed += p.shareAmount;
    }
  }

  return Array.from(balanceMap.values()).map((b) => ({
    ...b,
    paid: Math.round(b.paid * 100) / 100,
    owed: Math.round(b.owed * 100) / 100,
    netBalance: Math.round((b.paid - b.owed) * 100) / 100,
  }));
}

/**
 * Greedy debt simplification to minimize the number of peer-to-peer repayments.
 */
export function calculateMinimalSettlements(
  balances: MemberBalance[]
): SettlementTransfer[] {
  const debtors = balances
    .filter((b) => b.netBalance < -0.5)
    .map((b) => ({ ...b, remaining: Math.abs(b.netBalance) }))
    .sort((a, b) => b.remaining - a.remaining);

  const creditors = balances
    .filter((b) => b.netBalance > 0.5)
    .map((b) => ({ ...b, remaining: b.netBalance }))
    .sort((a, b) => b.remaining - a.remaining);

  const transfers: SettlementTransfer[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const transfer = Math.min(debtor.remaining, creditor.remaining);

    if (transfer >= 1) {
      transfers.push({
        fromMemberId: debtor.memberId,
        fromName: debtor.displayName,
        toMemberId: creditor.memberId,
        toName: creditor.displayName,
        amount: Math.round(transfer),
      });
    }

    debtor.remaining -= transfer;
    creditor.remaining -= transfer;

    if (debtor.remaining < 1) i++;
    if (creditor.remaining < 1) j++;
  }

  return transfers;
}
