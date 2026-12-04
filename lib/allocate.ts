/** Splits one combined payment across bakeries' open invoices, oldest due date first. Pure, so the form can preview it. */
export type OpenInvoice = { id: string; number: string; accountId: string; dueDate: string; outstanding: number };
export type Allocation = { accountId: string; invoiceId: string | null; invoiceNumber: string | null; amount: number };

export function allocate(amount: number, invoices: OpenInvoice[], accountIds: string[]): Allocation[] {
  const chosen = new Set(accountIds);
  const open = invoices
    .filter((i) => chosen.has(i.accountId) && i.outstanding > 0)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.number.localeCompare(b.number));
  const out: Allocation[] = [];
  let left = Math.max(0, Math.round(amount));
  for (const inv of open) {
    if (left <= 0) break;
    const take = Math.min(left, inv.outstanding);
    out.push({ accountId: inv.accountId, invoiceId: inv.id, invoiceNumber: inv.number, amount: take });
    left -= take;
  }
  if (left > 0 && accountIds.length) out.push({ accountId: accountIds[0], invoiceId: null, invoiceNumber: null, amount: left });
  return out;
}
