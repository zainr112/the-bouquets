import { db } from "./db";
import { cardSelect } from "./queries";

/** The admin's chosen order for trending products, kept as product ids in the "trendingOrder" setting. */
export async function trendingOrder(): Promise<string[]> {
  const row = await db.setting.findUnique({ where: { key: "trendingOrder" } });
  return row?.value ? row.value.split(",").filter(Boolean) : [];
}

export async function saveTrendingOrder(ids: string[]) {
  const value = ids.join(",");
  await db.setting.upsert({ where: { key: "trendingOrder" }, update: { value }, create: { key: "trendingOrder", value } });
}

/** Puts products in the saved order. Ones not placed yet keep their current order, after the placed ones. */
export function sortByOrder<T extends { id: string }>(items: T[], order: string[]): T[] {
  const at = new Map(order.map((id, i) => [id, i]));
  return items.map((p, i) => ({ p, k: at.get(p.id) ?? order.length + i })).sort((a, b) => a.k - b.k).map((x) => x.p);
}

/** Trending products for the store, in the admin's order. */
export async function trendingProducts(take?: number) {
  const [rows, order] = await Promise.all([
    db.product.findMany({ where: { active: true, trending: true }, select: cardSelect, orderBy: { updatedAt: "desc" } }),
    trendingOrder(),
  ]);
  const sorted = sortByOrder(rows, order);
  return take ? sorted.slice(0, take) : sorted;
}
