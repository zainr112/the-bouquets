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
export function isFavour(p: { type?: string | null }) {
  return p.type === "FAVOURS";
}

/** Favours are sold by the piece, from 10 up. */
export const FAVOUR_MIN = 10;
export const FAVOUR_MAX = 1000;
/** How many of a product one line of an order can have. */
export function qtyRange(p: { type?: string | null }) {
  return isFavour(p) ? { min: FAVOUR_MIN, max: FAVOUR_MAX } : { min: 1, max: 50 };
}
/** A quantity brought inside the product's range. */
export const fitQty = (p: { type?: string | null }, n: number) => {
  const { min, max } = qtyRange(p);
  return Math.max(min, Math.min(max, Math.floor(Number(n) || 0)));
};

/** The choices a customer makes on a favour. Prices are the same whichever they pick. */
export type FavourChoice = { colour: string; size: string; extra: string };
export const FAVOUR_OPTIONS: Record<keyof FavourChoice, readonly string[]> = {
  colour: ["Blush pink", "Gold & cream", "Bottle green", "Lilac & white", "Red & maroon", "Yellow (mayun)"],
  size: ["Small card (4 x 6 in)", "Large card (5 x 7 in)"],
  extra: ["Card only", "Dry fruit sachet", "Heart chocolate", "Glass bangles (choorian)", "Toffees"],
};
export const FAVOUR_LABELS: Record<keyof FavourChoice, string> = { colour: "Colour", size: "Size", extra: "On the card" };
/** What each of the shop's own favours comes with, so the page opens on what its photo shows. */
const FAVOUR_DEFAULTS: Record<string, Partial<FavourChoice>> = {
  "bridal-game-card": { colour: "Blush pink", size: "Small card (4 x 6 in)", extra: "Card only" },
  "dholki-dry-fruit-card": { colour: "Gold & cream", size: "Small card (4 x 6 in)", extra: "Dry fruit sachet" },
  "nikkah-chocolate-card": { colour: "Lilac & white", size: "Small card (4 x 6 in)", extra: "Heart chocolate" },
  "choorian-bangle-card": { colour: "Bottle green", size: "Small card (4 x 6 in)", extra: "Glass bangles (choorian)" },
};
export function defaultFavourChoice(slug: string): FavourChoice {
  const d = FAVOUR_DEFAULTS[slug] ?? {};
  return { colour: d.colour ?? FAVOUR_OPTIONS.colour[0], size: d.size ?? FAVOUR_OPTIONS.size[0], extra: d.extra ?? FAVOUR_OPTIONS.extra[0] };
}
/** Keeps only choices from the lists above, so an order never holds made-up text. */
export function cleanFavourChoice(c: unknown): FavourChoice | null {
  if (!c || typeof c !== "object") return null;
  const o = c as Record<string, unknown>;
  const pick = (k: keyof FavourChoice) => FAVOUR_OPTIONS[k].includes(String(o[k])) ? String(o[k]) : null;
  const colour = pick("colour"), size = pick("size"), extra = pick("extra");
  return colour && size && extra ? { colour, size, extra } : null;
}
/** "Blush pink · Small card (4 x 6 in) · Card only" */
export const favourChoiceText = (c: FavourChoice) => [c.colour, c.size, c.extra].join(" · ");

/** The personal touch a customer can add to a product: words on a cake, or names and a date on favours. */
export type PersonalNote = { label: string; placeholder: string; hint: string; tag: string };
export function noteFor(p: { type?: string | null; name: string }): PersonalNote | null {
  if (isFavour(p)) return {
    label: "Names and date on the favours",
    placeholder: "e.g. Ayesha & Ali, 14.02.2027",
    hint: "Printed on every card. Message us on WhatsApp for anything else.",
    tag: "Favour details",
  };
  if (isCake(p)) return {
    label: "Message on the cake",
    placeholder: "e.g. Happy Birthday Ayesha",
    hint: "Piped by hand on top. You can change it at checkout.",
    tag: "On the cake",
  };
  return null;
}
/** The label shown before a saved message on an order line. */
export const noteTag = (p: { type?: string | null; name: string }) => noteFor(p)?.tag ?? "Message";

export const PRODUCT_TYPES: Record<string, string> = {
  BOUQUET: "Bouquet",
  FLOWERS: "Fresh Flowers",
  CAKE: "Cake",
  BASKET: "Gift Basket",
  BOX: "Gift Box",
  COMBO: "Combo",
  FAVOURS: "Favour",
};

/** Plural names for the store menu, in menu order. */
export const CATEGORIES: { type: string; label: string }[] = [
  { type: "BOUQUET", label: "Bouquets" },
  { type: "FLOWERS", label: "Fresh flowers" },
  { type: "CAKE", label: "Cakes" },
  { type: "BOX", label: "Gift boxes" },
  { type: "BASKET", label: "Gift baskets" },
  { type: "COMBO", label: "Combos & balloons" },
  { type: "FAVOURS", label: "Favours" },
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
  "Faisal Town", "Wapda Town", "Valencia", "Lake City", "Askari",
  "Township", "Shadman", "Allama Iqbal Town", "Samanabad", "State Life", "Other",
];

/** Widths the /uploads route can resize product photos to (see app/uploads/[file]/route.ts). */
export const PHOTO_WIDTHS = [400, 800, 1200] as const;

/** A resized copy of an uploaded photo; any other image is returned as it is. */
export function sized(src: string, width: (typeof PHOTO_WIDTHS)[number]) {
  return src.startsWith("/uploads/") && !src.includes("?") ? `${src}?w=${width}` : src;
}

/** A srcSet of the resized copies, for an <img> that the browser can fit to the screen. */
export function photoSrcSet(src: string) {
  return src.startsWith("/uploads/") && !src.includes("?") ? PHOTO_WIDTHS.map((w) => `${src}?w=${w} ${w}w`).join(", ") : undefined;
}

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
