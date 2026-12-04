import { db } from "./db";
import { LAHORE_AREAS } from "./format";

export const DEFAULT_SETTINGS = {
  whatsapp: "03000000000",
  instagram: "thebouquets",
  /** JSON list of { name, fee } — delivery charge per Lahore area. Empty = built from the areas list. */
  deliveryAreas: "",
  bankDetails: "Bank: —\nAccount title: The Bouquets\nIBAN: —",
  announcement: "Delivering across Lahore · Payment by bank transfer",
  businessAddress: "Lahore, Pakistan",
  googleReviewsUrl: "",
  googleRating: "",
  googleReviewCount: "",
};
export type Settings = typeof DEFAULT_SETTINGS;
export type DeliveryArea = { name: string; fee: number };

export async function getSettings(): Promise<Settings> {
  const rows = await db.setting.findMany();
  const s = { ...DEFAULT_SETTINGS };
  for (const r of rows) if (r.key in s) (s as Record<string, string>)[r.key] = r.value;
  if (!s.deliveryAreas) {
    // Until areas are set up, every area costs the old flat delivery fee.
    const flat = Number(rows.find((r) => r.key === "deliveryFee")?.value) || 300;
    s.deliveryAreas = JSON.stringify(LAHORE_AREAS.filter((a) => a !== "Other").map((name) => ({ name, fee: flat })));
  }
  return s;
}

export function deliveryAreas(s: Settings): DeliveryArea[] {
  try {
    const list = JSON.parse(s.deliveryAreas) as DeliveryArea[];
    return list
      .filter((a) => a && typeof a.name === "string" && a.name.trim())
      .map((a) => ({ name: a.name.trim(), fee: Math.max(0, Math.round(Number(a.fee) || 0)) }));
  } catch {
    return [];
  }
}

/** Delivery charge for an area, or null if we don't deliver there. */
export function feeFor(s: Settings, area: string): number | null {
  return deliveryAreas(s).find((a) => a.name === area)?.fee ?? null;
}
