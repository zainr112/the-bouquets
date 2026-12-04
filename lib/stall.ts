import { db } from "./db";

export type Special = { name: string; price: number };
export type StallConfig = {
  show: boolean;
  sign: string;
  tagline: string;
  headline: string;
  headlineAccent: string;
  specialsTitle: string;
  specials: Special[]; // empty = use the shelf products
  shelf: string[]; // product ids in order; empty = latest trending products
  bellText: string;
  bellMessage: string;
  linkText: string;
};

export const DEFAULT_STALL: StallConfig = {
  show: true,
  sign: "The Bouquets",
  tagline: "Fresh flowers · Lahore",
  headline: "On the cart",
  headlineAccent: "this week",
  specialsTitle: "Today’s picks",
  specials: [],
  shelf: [],
  bellText: "Order on WhatsApp",
  bellMessage: "Hi! I'd like to order from your flower cart: ",
  linkText: "See all bestsellers",
};

export async function getStall(): Promise<StallConfig> {
  const row = await db.setting.findUnique({ where: { key: "stall" } });
  if (!row) return DEFAULT_STALL;
  try {
    return { ...DEFAULT_STALL, ...(JSON.parse(row.value) as Partial<StallConfig>) };
  } catch {
    return DEFAULT_STALL;
  }
}
