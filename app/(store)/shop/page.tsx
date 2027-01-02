import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";
import { PRODUCT_TYPES, CATEGORIES } from "@/lib/format";
import { CATEGORY_LANDING } from "@/lib/collections";
import ShopFilters from "@/components/store/ShopFilters";
import { ProductGrid } from "@/components/store/ProductCard";
import ProductImage from "@/components/store/ProductImage";

type SP = { type?: string; occasion?: string; sort?: string; q?: string; price?: string };

/** Price bands for the filter, in rupees: [from, up to]. */
const PRICES: Record<string, { label: string; min?: number; max?: number }> = {
  "0-2000": { label: "Under Rs. 2,000", max: 1999 },
  "2000-5000": { label: "Rs. 2,000 to 5,000", min: 2000, max: 5000 },
  "5000-10000": { label: "Rs. 5,000 to 10,000", min: 5001, max: 10000 },
  "10000-": { label: "Over Rs. 10,000", min: 10001 },
};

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
    // each occasion's bubble shows the photo of its favourite piece
    db.occasion.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { slug: true, name: true, products: { where: { active: true, image: { not: null } }, select: { image: true }, orderBy: [{ trending: "desc" }, { updatedAt: "desc" }], take: 8 } } }),
  ]);
  const href = (patch: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    const merged = { ...sp, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `/shop?${s}` : "/shop";
  };
  const pill = (active: boolean) =>
    `shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-[13px] transition ${active ? "border-forest-900 bg-forest-900 text-cream-50" : "border-forest-900/15 bg-white text-forest-900/80 hover:border-forest-900/40"}`;
  // a different photo for each occasion where there is one
  const used = new Set<string>();
  const bubbles = occasions.map((o) => {
    const img = o.products.find((x) => x.image && !used.has(x.image))?.image ?? o.products[0]?.image ?? null;
    if (img) used.add(img);
    return { slug: o.slug, name: o.name, img };
  });
  const cat = CATEGORIES.find((c) => c.type === sp.type);
  const occ = occasions.find((o) => o.slug === sp.occasion);
  const filtered = !!(sp.type || sp.occasion || q || band || (sp.sort && sp.sort !== "loved"));

  return (
    <>
      <section className="container-x pt-8 md:pt-12">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="lg:shrink-0">
            <div className="eyebrow text-gold-500">{cat ? "Category" : "The collection"} · {products.length} {products.length === 1 ? "piece" : "pieces"}</div>
            <h1 className="mt-2.5 text-[40px] leading-[1.02] md:text-[54px] lg:whitespace-nowrap">
              {cat ? cat.label : occ ? <>For <em className="text-wine-800">{occ.name.toLowerCase()}</em></> : <>What&rsquo;s the <em className="text-wine-800">occasion?</em></>}
            </h1>
            {cat?.type === "FAVOURS" && <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-forest-900/70">Welcome cards and thank you gifts for your dholki, mayun, nikkah or wedding. Pick the colour, size and what goes on the card, with your names and date printed on every one. From 10 pieces.</p>}
          </div>
          {occasions.length > 0 && (
            <nav aria-label="Shop by occasion" className="tb-rail -mx-5 min-w-0 gap-3 px-5 pb-1 md:-mx-10 md:px-10 lg:mx-0 lg:px-0 lg:[mask-image:linear-gradient(90deg,#000_88%,transparent)]">
              {bubbles.map((o) => {
                const on = sp.occasion === o.slug, img = o.img;
                return (
                  <Link key={o.slug} href={href({ occasion: on ? undefined : o.slug })} scroll={false} className="group w-[76px] shrink-0 text-center md:w-[88px]" aria-current={on ? "page" : undefined}>
                    <span className={`mx-auto block h-[68px] w-[68px] overflow-hidden rounded-full bg-blush-200 ring-offset-[3px] ring-offset-cream-100 transition md:h-[80px] md:w-[80px] ${on ? "ring-2 ring-gold-500" : "ring-1 ring-forest-900/10 group-hover:ring-gold-400"}`}>
                      {img && <ProductImage image={img} type="BOUQUET" name="" sizes="90px" className="transition duration-700 group-hover:scale-110" />}
                    </span>
                    <span className={`mt-2 block truncate text-[12px] md:text-[13px] ${on ? "font-medium text-forest-900" : "text-forest-900/70"}`}>{o.name}</span>
                  </Link>
                );
              })}
            </nav>
          )}
        </div>
      </section>
      <section className="container-x pb-24">
        <div className="sticky top-[68px] z-20 -mx-5 mt-6 mb-6 border-b border-line bg-cream-100/90 px-5 py-3.5 backdrop-blur-md md:top-[84px] md:-mx-10 md:mb-8 md:px-10">
          <div className="flex flex-col gap-3">
            <div className="tb-rail -mx-5 gap-2 px-5 md:-mx-10 md:px-10">
              <Link href={href({ type: undefined })} scroll={false} className={pill(!sp.type)}>All</Link>
              {CATEGORIES.map((c) => <Link key={c.type} href={href({ type: c.type })} scroll={false} className={pill(sp.type === c.type)}>{c.label}</Link>)}
            </div>
            <ShopFilters sp={{ type: sp.type, occasion: sp.occasion, q: q || undefined, price: band ? sp.price : undefined, sort: sp.sort }} prices={Object.entries(PRICES).map(([k, b]) => [k, b.label])} />
          </div>
        </div>
        {products.length ? <ProductGrid products={products} feature={!filtered} /> : (
          <div className="rounded-[22px] bg-white py-16 text-center">
            <p className="font-display text-[26px]">{q ? <>Nothing matches &ldquo;{q}&rdquo;</> : "Nothing matches these filters"}</p>
            <p className="mt-2 text-[14px] text-stone-500">Try another word or price, or tell us what you have in mind on WhatsApp and we&rsquo;ll make it.</p>
            <Link href="/shop" className="btn-ghost mt-6 px-6 py-3">See everything</Link>
          </div>
        )}
      </section>
    </>
  );
}
