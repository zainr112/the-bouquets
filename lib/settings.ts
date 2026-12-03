import { db } from "./db";

export const DEFAULT_SETTINGS = {
  whatsapp: "03000000000",
  instagram: "thebouquets",
  deliveryFee: "300",
  freeDeliveryOver: "8000",
  bankDetails: "Bank: —\nAccount title: The Bouquets\nIBAN: —",
  announcement: "Same-day delivery across Lahore on orders before 2 pm",
  businessAddress: "Lahore, Pakistan",
  googleReviewsUrl: "",
  googleRating: "",
  googleReviewCount: "",
};
export type Settings = typeof DEFAULT_SETTINGS;

export async function getSettings(): Promise<Settings> {
  const rows = await db.setting.findMany();
  const s = { ...DEFAULT_SETTINGS };
  for (const r of rows) if (r.key in s) (s as Record<string, string>)[r.key] = r.value;
  return s;
}
