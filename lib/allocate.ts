/** Splits one combined payment across bakeries by what each owes, in the order chosen. Pure, so the form can preview it. */
export type OpenBalance = { accountId: string; outstanding: number };
export type Allocation = { accountId: string; amount: number };

export function allocate(amount: number, balances: OpenBalance[], accountIds: string[]): Allocation[] {
  const owed = new Map(balances.map((b) => [b.accountId, b.outstanding]));
  const out: Allocation[] = [];
  let left = Math.max(0, Math.round(amount));
  for (const id of accountIds) {
    if (left <= 0) break;
    const take = Math.min(left, Math.max(0, owed.get(id) ?? 0));
    if (take > 0) {
      out.push({ accountId: id, amount: take });
      left -= take;
    }
  }
  if (left > 0 && accountIds.length) {
    const first = out.find((p) => p.accountId === accountIds[0]);
    if (first) first.amount += left;
    else out.unshift({ accountId: accountIds[0], amount: left });
  }
  return out;
}
