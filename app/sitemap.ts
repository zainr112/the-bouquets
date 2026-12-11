import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";
import { CATEGORIES } from "@/lib/format";
import { COLLECTIONS, CATEGORY_LANDING } from "@/lib/collections";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, occasions] = await Promise.all([
    db.product.findMany({ where: { active: true }, select: { slug: true, updatedAt: true } }),
    db.occasion.findMany({ select: { slug: true } }),
  ]);
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: "daily" | "weekly" | "monthly" = "weekly", lastModified = now) =>
    ({ url: `${SITE_URL}${path}`, lastModified, changeFrequency, priority });
  return [
    page("", 1, "daily"),
    page("/shop", 0.9, "daily"),
    page("/trending", 0.8),
    // categories with a Lahore landing page are listed once, under /lahore/…
    ...CATEGORIES.filter((c) => !CATEGORY_LANDING[c.type]).map((c) => page(`/shop?type=${c.type}`, 0.8)),
    page("/make-your-own", 0.8, "monthly"),
    page("/delivery", 0.6, "monthly"),
    page("/policies", 0.4, "monthly"),
    ...COLLECTIONS.map((c) => page(`/lahore/${c.slug}`, 0.85)),
    ...occasions.map((o) => page(`/occasions/${o.slug}`, 0.8)),
    ...products.map((p) => page(`/product/${p.slug}`, 0.7, "weekly", p.updatedAt)),
  ];
}
