/** The public address of the shop. Search engines are pointed here, never at admin.thebouquets.store. */
export const SITE_URL = "https://thebouquets.store";
export const SITE_NAME = "The Bouquets";
export const SITE_DESCRIPTION =
  "Fresh flower bouquets, cakes, gift baskets and gift boxes in Lahore. Hand-made to order for birthdays, anniversaries and every occasion, and delivered anywhere in Lahore.";
export const SITE_KEYWORDS = [
  "flowers Lahore", "flower delivery Lahore", "bouquets Lahore", "florist in Lahore", "gifts Lahore", "gift delivery Lahore",
  "online gifts Lahore", "birthday gifts Lahore", "anniversary gifts Lahore", "cake and flowers Lahore", "cake delivery Lahore",
  "gift baskets Lahore", "gift boxes Lahore", "money bouquet Lahore", "chocolate bouquet Lahore", "send flowers to Lahore",
];

/** JSON for a <script type="application/ld+json">, with "<" escaped so it can never close the tag. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
