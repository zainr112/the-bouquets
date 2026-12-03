import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";
import { PRODUCT_TYPES } from "@/lib/format";
import PageIntro from "@/components/store/PageIntro";
import { ProductGrid } from "@/components/store/ProductCard";

export const metadata = { title: "Shop" };

const SORTS: Record<string, Prisma.ProductOrderByWithRelationInput> = {
  new: { createdAt: "desc" }, low: { price: "asc" }, high: { price: "desc" },
};

export default async function Shop({ searchParams }: { searchParams: Promise<{ type?: string; occasion?: string; sort?: string }> }) {
  const sp = await searchParams;
  const where: Prisma.ProductWhereInput = { active: true };
  if (sp.type && PRODUCT_TYPES[sp.type]) where.type = sp.type;
  if (sp.occasion) where.occasions = { some: { slug: sp.occasion } };
  const [products, occasions] = await Promise.all([
    db.product.findMany({ where, select: cardSelect, orderBy: SORTS[sp.sort ?? "new"] ?? SORTS.new }),
    db.occasion.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const href = (patch: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    const merged = { ...sp, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `/shop?${s}` : "/shop";
  };
  const chip = (active: boolean) =>
    `whitespace-nowrap rounded-full border px-4 py-2 text-[13px] transition ${active ? "border-forest-800 bg-forest-800 text-cream-100" : "border-forest-900/15 hover:border-forest-900/50"}`;

  return (
    <>
      <PageIntro eyebrow="The shop" title="Everything we" italic="make by hand." text="Bouquets, cakes, baskets and boxes, all delivered across Lahore." />
      <section className="mx-auto max-w-7xl px-5 pb-28 md:px-8">
        <div className="sticky top-16 z-20 -mx-5 mb-10 space-y-3 border-y border-forest-900/10 bg-cream-100/90 px-5 py-4 backdrop-blur-xl md:mx-0 md:rounded-2xl md:border md:px-5">
          <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none]">
            <Link href={href({ type: undefined })} className={chip(!sp.type)}>All</Link>
            {Object.entries(PRODUCT_TYPES).map(([k, v]) => <Link key={k} href={href({ type: k })} className={chip(sp.type === k)}>{v}</Link>)}
            <div className="ml-auto flex shrink-0 items-center gap-2 pl-4 text-[13px] text-forest-900/60">
              Sort
              {[["new", "Newest"], ["low", "Price ↑"], ["high", "Price ↓"]].map(([k, v]) => (
                <Link key={k} href={href({ sort: k === "new" ? undefined : k })} className={`rounded-full px-3 py-1.5 ${(sp.sort ?? "new") === k ? "bg-forest-900/8 text-forest-900" : ""}`}>{v}</Link>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none]">
            <span className="eyebrow shrink-0 text-forest-900/45">For</span>
            <Link href={href({ occasion: undefined })} className={chip(!sp.occasion)}>Any occasion</Link>
            {occasions.map((o) => <Link key={o.slug} href={href({ occasion: o.slug })} className={chip(sp.occasion === o.slug)}>{o.name}</Link>)}
          </div>
        </div>
        <p className="mb-8 text-sm text-forest-900/50">{products.length} {products.length === 1 ? "piece" : "pieces"}</p>
        <ProductGrid products={products} />
      </section>
    </>
  );
}
