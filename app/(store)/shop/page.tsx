import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";
import { PRODUCT_TYPES, CATEGORIES } from "@/lib/format";
import { CATEGORY_LANDING } from "@/lib/collections";
import PageIntro from "@/components/store/PageIntro";
import { ProductGrid } from "@/components/store/ProductCard";

type SP = { type?: string; occasion?: string; sort?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }) {
  const { type } = await searchParams;
  const cat = CATEGORIES.find((c) => c.type === type);
  if (cat) return {
    title: `${cat.label} in Lahore`,
    description: `Order ${cat.label.toLowerCase()} from The Bouquets. Made to order and delivered with care anywhere in Lahore.`,
    alternates: { canonical: CATEGORY_LANDING[cat.type] ?? `/shop?type=${cat.type}` },
  };
  return {
    title: "Shop flowers, cakes & gift boxes in Lahore",
    description: "Browse bouquets, fresh flowers, cakes, gift baskets, gift boxes and combos. Made to order and delivered anywhere in Lahore.",
    alternates: { canonical: "/shop" },
  };
}

const SORTS: Record<string, Prisma.ProductOrderByWithRelationInput> = {
  new: { createdAt: "desc" }, low: { price: "asc" }, high: { price: "desc" },
};

export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const where: Prisma.ProductWhereInput = { active: true };
  if (sp.type && PRODUCT_TYPES[sp.type]) where.type = sp.type;
  if (sp.occasion) where.occasions = { some: { slug: sp.occasion } };
  const [products, occasions] = await Promise.all([
    db.product.findMany({ where, select: cardSelect, orderBy: SORTS[sp.sort ?? "new"] ?? SORTS.new }),
    db.occasion.findMany({ orderBy: { name: "asc" } }),
  ]);
  const href = (patch: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    const merged = { ...sp, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `/shop?${s}` : "/shop";
  };
  const chip = (active: boolean) =>
    `whitespace-nowrap border-b py-1 text-[13px] uppercase tracking-[0.1em] transition ${active ? "border-forest-900 text-forest-900" : "border-transparent text-forest-900/55 hover:text-forest-900"}`;

  return (
    <>
      {(() => {
        const cat = CATEGORIES.find((c) => c.type === sp.type);
        return cat
          ? <PageIntro eyebrow="Category" title={cat.label} text={`Every one made to order and delivered with care across Lahore.`} />
          : <PageIntro eyebrow="Shop" title="The collection" text="Bouquets, cakes, gift baskets and boxes, made to order and delivered across Lahore." />;
      })()}
      <section className="container-x pb-24">
        <div className="sticky top-[68px] z-20 -mx-5 mb-10 space-y-3 border-b border-line bg-cream-100 px-5 py-4 md:top-[84px] md:-mx-10 md:px-10">
          <div className="flex items-center gap-6 overflow-x-auto [scrollbar-width:none]">
            <Link href={href({ type: undefined })} className={chip(!sp.type)}>All</Link>
            {CATEGORIES.map((c) => <Link key={c.type} href={href({ type: c.type })} className={chip(sp.type === c.type)}>{c.label}</Link>)}
          </div>
          <div className="flex items-center gap-3 text-[13px]">
            <label htmlFor="occ" className="sr-only">Occasion</label>
            <form action="/shop" className="flex flex-1 flex-wrap items-center gap-3">
              {sp.type && <input type="hidden" name="type" value={sp.type} />}
              <select id="occ" name="occasion" defaultValue={sp.occasion ?? ""} className="rounded-[3px] border border-forest-900/20 bg-white px-3 py-2 text-base sm:text-[13px]">
                <option value="">Any occasion</option>
                {occasions.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
              </select>
              <select name="sort" defaultValue={sp.sort ?? ""} className="rounded-[3px] border border-forest-900/20 bg-white px-3 py-2 text-base sm:text-[13px]">
                <option value="">Newest</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
              <button className="text-[12px] uppercase tracking-[0.12em] underline underline-offset-4">Apply</button>
            </form>
            <span className="hidden text-stone-500 sm:block">{products.length} {products.length === 1 ? "item" : "items"}</span>
          </div>
        </div>
        <ProductGrid products={products} />
      </section>
    </>
  );
}
