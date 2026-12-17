/** The public address of the shop. Search engines are pointed here, never at admin.thebouquets.store. */
export const SITE_URL = "https://thebouquets.store";
export const SITE_NAME = "The Bouquets";
/** Other ways people write the shop's name, so a search for any of them finds it. */
export const SITE_ALT_NAMES = ["The Bouquets Lahore", "TheBouquets", "thebouquets.store"];
export const SITE_DESCRIPTION =
  "Fresh flower bouquets, cakes, gift baskets and gift boxes in Lahore. Hand-made to order for birthdays, anniversaries and every occasion, and delivered anywhere in Lahore.";
export const SITE_KEYWORDS = [
  "flowers Lahore", "flower delivery Lahore", "bouquets Lahore", "florist in Lahore", "gifts Lahore", "gift delivery Lahore",
  "online gifts Lahore", "birthday gifts Lahore", "anniversary gifts Lahore", "cake and flowers Lahore", "cake delivery Lahore",
  "gift baskets Lahore", "gift boxes Lahore", "money bouquet Lahore", "chocolate bouquet Lahore", "send flowers to Lahore",
  "hampers Lahore", "birthday cake Lahore", "custom cake Lahore", "rose bouquet Lahore", "Eid gifts Lahore", "flower shop Lahore",
  "online flower delivery Lahore", "gift shop Lahore", "surprise gifts Lahore",
];

/** JSON for a <script type="application/ld+json">, with "<" escaped so it can never close the tag. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
