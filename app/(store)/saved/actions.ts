"use server";
import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";

/** The saved products still on sale, in the order they were saved. */
export async function savedCards(ids: string[]) {
  const list = ids.filter((x) => typeof x === "string").slice(0, 60);
  if (!list.length) return [];
  const rows = await db.product.findMany({ where: { id: { in: list }, active: true }, select: cardSelect });
  return list.map((id) => rows.find((r) => r.id === id)).filter((r) => !!r);
}
