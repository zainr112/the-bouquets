import { db } from "./db";

/**
 * Bakeries work on sale-or-return: stock is delivered (a delivery note), the bakery reports
 * what it sold, and pays for that. So a bakery owes the value of its sales minus its payments.
 */
export async function accountSummaries() {
  const accounts = await db.bakeryAccount.findMany({
    orderBy: [{ active: "desc" }, { name: "asc" }, { branch: "asc" }],
    include: { invoices: { include: { items: true }, orderBy: { issueDate: "asc" } }, payments: true, returns: true, sales: true },
  });
  return accounts.map((a) => {
    const delivered = a.invoices.reduce((n, i) => n + i.total, 0);
    const sold = a.sales.reduce((n, s) => n + s.quantity * s.unitPrice, 0);
    const paid = a.payments.reduce((n, p) => n + p.amount, 0);
    const stock = stockAtBranch(a.invoices.flatMap((i) => i.items), a.sales, a.returns);
    const unitsAtBakery = stock.reduce((n, s) => n + Math.max(0, s.atBakery), 0);
    const stockValue = stock.reduce((n, s) => n + Math.max(0, s.atBakery) * s.unitPrice, 0);
    const lastDelivery = a.invoices.map((i) => i.issueDate).sort((x, y) => +y - +x)[0] ?? null;
    return { ...a, delivered, sold, paid, balance: sold - paid, unitsAtBakery, stockValue, lastDelivery };
  });
}

export type StockLine = { name: string; delivered: number; sold: number; returned: number; atBakery: number; unitPrice: number; productId: string | null };

/** Per item name: delivered, sold, taken back, and what is still at the bakery. */
export function stockAtBranch(
  items: { name: string; quantity: number; unitPrice: number; productId?: string | null }[],
  sales: { name: string; quantity: number }[],
  returns: { name: string; quantity: number }[],
): StockLine[] {
  const map = new Map<string, StockLine>();
  const get = (name: string) => {
    let m = map.get(name);
    if (!m) map.set(name, (m = { name, delivered: 0, sold: 0, returned: 0, atBakery: 0, unitPrice: 0, productId: null }));
    return m;
  };
  for (const i of items) {
    const m = get(i.name);
    m.delivered += i.quantity;
    m.unitPrice = i.unitPrice; // latest delivery price wins (items arrive oldest first)
    m.productId = i.productId ?? m.productId;
  }
  for (const s of sales) get(s.name).sold += s.quantity;
  for (const r of returns) get(r.name).returned += r.quantity;
  return [...map.values()]
    .map((m) => ({ ...m, atBakery: m.delivered - m.sold - m.returned }))
    .sort((a, b) => b.delivered - a.delivered);
}

export function monthStart(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

/** What each bakery still owes (sales minus payments), for splitting a combined payment. */
export async function openBalances() {
  const accounts = await accountSummaries();
  return accounts.map((a) => ({ accountId: a.id, outstanding: a.balance }));
}

export type ShopShelf = { id: string; name: string; branch: string; address: string; items: { name: string; available: boolean }[] };

/** What each bakery shown on the website has on its shelf right now (available or sold out, no counts). */
export async function shopShelves(): Promise<ShopShelf[]> {
  const accounts = await db.bakeryAccount.findMany({
    where: { active: true, showOnSite: true },
    orderBy: [{ name: "asc" }, { branch: "asc" }],
    include: {
      invoices: { orderBy: { issueDate: "asc" }, select: { items: { select: { name: true, quantity: true, unitPrice: true } } } },
      sales: { select: { name: true, quantity: true } },
      returns: { select: { name: true, quantity: true } },
    },
  });
  return accounts.map((a) => ({
    id: a.id, name: a.name, branch: a.branch, address: a.address,
    items: stockAtBranch(a.invoices.flatMap((i) => i.items), a.sales, a.returns)
      .filter((s) => s.delivered > 0)
      .map((s) => ({ name: s.name, available: s.atBakery > 0 }))
      .sort((x, y) => Number(y.available) - Number(x.available) || x.name.localeCompare(y.name)),
  }));
}
