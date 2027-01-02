import { db } from "./db";

export const DEFAULT_SETTINGS = {
  whatsapp: "03000000000",
  instagram: "thebouquets",
  /** One delivery charge for anywhere in Lahore. */
  flatDeliveryFee: "500",
  bankDetails: "Bank: \nAccount title: The Bouquets\nIBAN: ",
  announcement: "Delivering with care across Lahore",
  businessAddress: "Lahore, Pakistan",
  googleReviewsUrl: "",
  googleRating: "",
  googleReviewCount: "",
  /** Phool stamps: every Nth order gets the reward. 0 turns stamps off. */
  stampsNeeded: "5",
  stampReward: "a free mini bouquet",
  /** Refer a friend: rupees off for the friend's first order, and the same again for the person who shared the code. 0 turns it off. */
  referralAmount: "300",
  /** Cash on delivery for orders up to this many rupees. 0 or empty turns it off. */
  codMax: "0",
  /** JazzCash and Easypaisa: the number and account name customers pay to. Empty hides the method. */
  jazzcash: "",
  easypaisa: "",
  /** Same-day delivery cutoff in Lahore time, e.g. 16:00. Empty shows no promise and lets customers pick today. */
  sameDayCutoff: "",
  /** the home page street: "classic" or "gulberg" */
  shopLook: "classic",
  /** "auto" follows the Lahore clock; or morning, evening or night */
  streetTime: "auto",
  /** "auto" follows live Lahore weather; or clear, cloudy, rain or fog */
  streetWeather: "auto",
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

/** Loyalty and referral numbers, with safe fallbacks. */
export function rewards(s: Settings) {
  const n = (v: string, d: number) => (v.trim() === "" || !Number.isFinite(Number(v)) ? d : Math.max(0, Math.round(Number(v))));
  return { stamps: Math.min(20, n(s.stampsNeeded, 5)), reward: s.stampReward.trim() || "a free mini bouquet", referral: n(s.referralAmount, 300) };
}
