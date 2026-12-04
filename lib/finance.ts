import { db } from "./db";

export type InvoiceWithPaid = { id: string; number: string; total: number; dueDate: Date; issueDate: Date; paid: number; status: "PAID" | "PARTIAL" | "UNPAID" | "OVERDUE" };

export function invoiceStatus(total: number, paid: number, due: Date): InvoiceWithPaid["status"] {
  if (paid >= total) return "PAID";
  if (due < new Date()) return "OVERDUE";
  return paid > 0 ? "PARTIAL" : "UNPAID";
}

export async function accountSummaries() {
  const accounts = await db.bakeryAccount.findMany({
    orderBy: [{ active: "desc" }, { name: "asc" }, { branch: "asc" }],
    include: { invoices: { include: { payments: true } }, payments: true, returns: true },
  });
  return accounts.map((a) => {
    const invoiced = a.invoices.reduce((n, i) => n + i.total, 0);
    const paid = a.payments.reduce((n, p) => n + p.amount, 0);
    const credited = a.returns.reduce((n, r) => n + r.credit, 0);
    const overdue = a.invoices.filter((i) => invoiceStatus(i.total, i.payments.reduce((n, p) => n + p.amount, 0), i.dueDate) === "OVERDUE");
    const lastDelivery = a.invoices.map((i) => i.issueDate).sort((x, y) => +y - +x)[0] ?? null;
    return { ...a, invoiced, paid, credited, balance: invoiced - paid - credited, overdueCount: overdue.length, lastDelivery };
  });
}

/** Units delivered minus units returned, per product name, for one bakery. */
export function stockAtBranch(items: { name: string; quantity: number }[], returns: { name: string; quantity: number }[]) {
  const map = new Map<string, { delivered: number; returned: number }>();
  for (const i of items) {
    const m = map.get(i.name) ?? { delivered: 0, returned: 0 };
    m.delivered += i.quantity;
    map.set(i.name, m);
  }
  for (const r of returns) {
    const m = map.get(r.name) ?? { delivered: 0, returned: 0 };
    m.returned += r.quantity;
    map.set(r.name, m);
  }
  return [...map.entries()].map(([name, v]) => ({ name, ...v, net: v.delivered - v.returned })).sort((a, b) => b.delivered - a.delivered);
}

export function monthStart(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

/** Every unpaid or part-paid invoice, with what is still owed on it. */
export async function openInvoices() {
  const invoices = await db.invoice.findMany({ include: { payments: { select: { amount: true } } } });
  return invoices
    .map((i) => ({ id: i.id, number: i.number, accountId: i.accountId, dueDate: i.dueDate.toISOString(), outstanding: i.total - i.payments.reduce((n, p) => n + p.amount, 0) }))
    .filter((i) => i.outstanding > 0);
}
