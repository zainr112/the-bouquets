export const rs = (n: number) => "Rs. " + Math.round(n).toLocaleString("en-PK");

export const date = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** Cakes (and combos with a cake in them) can have a message written on top. */
export const CAKE_MESSAGE_MAX = 40;
export function isCake(p: { type?: string | null; name: string }) {
  return p.type === "CAKE" || /cake/i.test(p.name);
}

export const PRODUCT_TYPES: Record<string, string> = {
  BOUQUET: "Bouquet",
  FLOWERS: "Fresh Flowers",
  CAKE: "Cake",
  BASKET: "Gift Basket",
  BOX: "Gift Box",
  COMBO: "Combo",
};

/** Plural names for the store menu, in menu order. */
export const CATEGORIES: { type: string; label: string }[] = [
  { type: "BOUQUET", label: "Bouquets" },
  { type: "FLOWERS", label: "Fresh flowers" },
  { type: "CAKE", label: "Cakes" },
  { type: "BOX", label: "Gift boxes" },
  { type: "BASKET", label: "Gift baskets" },
  { type: "COMBO", label: "Combos & balloons" },
];

export const ORDER_STATUS: Record<string, string> = {
  PENDING: "New",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const EXPENSE_CATEGORIES: Record<string, string> = {
  FLOWERS: "Flowers",
  PACKAGING: "Packaging & wrapping",
  BAKERY_SUPPLIES: "Cake & bakery supplies",
  DELIVERY: "Delivery / rider",
  MARKETING: "Marketing",
  OTHER: "Other",
};

export const LAHORE_AREAS = [
  "DHA", "Gulberg", "Model Town", "Johar Town", "Bahria Town", "Cantt", "Garden Town",
  "Faisal Town", "Wapda Town", "Valencia", "Lake City", "Askari", "Iqbal Town",
  "Township", "Shadman", "Allama Iqbal Town", "Samanabad", "State Life", "Other",
];

export function waLink(number: string, text: string) {
  const n = number.replace(/[^0-9]/g, "").replace(/^0/, "92");
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}

/** Today's date as YYYY-MM-DD in local time (toISOString alone would use UTC). */
export function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}
