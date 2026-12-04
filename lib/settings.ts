import { db } from "./db";

export const DEFAULT_SETTINGS = {
  whatsapp: "03000000000",
  instagram: "thebouquets",
  /** One delivery charge for anywhere in Lahore. */
  flatDeliveryFee: "500",
  bankDetails: "Bank: \nAccount title: The Bouquets\nIBAN: ",
  announcement: "Delivering across Lahore · Payment by bank transfer",
  businessAddress: "Lahore, Pakistan",
  googleReviewsUrl: "",
  googleRating: "",
  googleReviewCount: "",
};
export type Settings = typeof DEFAULT_SETTINGS;

/** Shown wherever the delivery charge is. */
export const DELIVERY_NOTE = "Every bouquet travels with us held upright and handled like glass, so it reaches your door just as we wrapped it.";

export async function getSettings(): Promise<Settings> {
  const rows = await db.setting.findMany();
  const s = { ...DEFAULT_SETTINGS };
  for (const r of rows) if (r.key in s) (s as Record<string, string>)[r.key] = r.value;
  return s;
}

/** The delivery charge, Rs 500 unless changed in Settings. */
export function deliveryFee(s: Settings): number {
  const n = Number(s.flatDeliveryFee);
  return s.flatDeliveryFee.trim() !== "" && Number.isFinite(n) && n >= 0 ? Math.round(n) : 500;
}
