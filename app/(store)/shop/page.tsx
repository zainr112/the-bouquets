import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";
import { PRODUCT_TYPES, CATEGORIES } from "@/lib/format";
import { CATEGORY_LANDING } from "@/lib/collections";
import ShopBrowse, { PRICES, shopOccasions, type ShopSP } from "@/components/store/ShopBrowse";

type SP = ShopSP;

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }) {
  const { type, q, price } = await searchParams;
  // Search results and price bands are for shoppers, not for Google: keep them out of the index.
  if (q?.trim() || price) return { title: q?.trim() ? `Search: ${q.trim().slice(0, 60)}` : "Shop", robots: { index: false, follow: true }, alternates: { canonical: "/shop" } };
  const cat = CATEGORIES.find((c) => c.type === type);
  if (cat) return {
    title: `${cat.label} in Lahore`,
    description: cat.type === "FAVOURS"
      ? "Personalised favours for weddings, dholki, mayun and nikkah in Lahore: welcome cards with dry fruit, chocolate or bangles, with your names and date. From 10 pieces."
      : `Order ${cat.label.toLowerCase()} from The Bouquets. Made to order and delivered with care anywhere in Lahore.`,
    alternates: { canonical: CATEGORY_LANDING[cat.type] ?? `/shop?type=${cat.type}` },
  };
  return {
    title: "Shop flowers, cakes & gift boxes in Lahore",
    description: "Browse bouquets, fresh flowers, cakes, gift baskets, gift boxes and combos. Made to order and delivered anywhere in Lahore.",
    alternates: { canonical: "/shop" },
  };
}

const SORTS: Record<string, Prisma.ProductOrderByWithRelationInput[]> = {
  // "Most loved" (the default): trending pieces first, then the newest
  loved: [{ trending: "desc" }, { createdAt: "desc" }],
  new: [{ createdAt: "desc" }], low: [{ price: "asc" }], high: [{ price: "desc" }],
};

export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const where: Prisma.ProductWhereInput = { active: true };
  if (sp.type && PRODUCT_TYPES[sp.type]) where.type = sp.type;
  if (sp.occasion) where.occasions = { some: { slug: sp.occasion } };
  const q = sp.q?.trim().slice(0, 60) ?? "";
  if (q) where.OR = [{ name: { contains: q } }, { description: { contains: q } }];
  const band = sp.price ? PRICES[sp.price] : undefined;
  if (band) where.price = { ...(band.min != null ? { gte: band.min } : {}), ...(band.max != null ? { lte: band.max } : {}) };
  const [products, occasions] = await Promise.all([
    db.product.findMany({ where, select: cardSelect, orderBy: SORTS[sp.sort ?? "loved"] ?? SORTS.loved }),
    shopOccasions(),
  ]);
  return <ShopBrowse sp={sp} products={products} occasions={occasions} q={q} band={band} />;
}
