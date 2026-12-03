import Link from "next/link";
import { notFound } from "next/navigation";
import { Truck, PenLine, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { cardSelect } from "@/lib/queries";
import { rs, PRODUCT_TYPES, waLink } from "@/lib/format";
import ProductImage from "@/components/store/ProductImage";
import AddToCart from "@/components/store/AddToCart";
import { ProductGrid } from "@/components/store/ProductCard";
import { Reveal } from "@/components/store/Reveal";
import { WhatsAppIcon } from "@/components/store/icons";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await db.product.findUnique({ where: { slug: (await params).slug } });
  return { title: p?.name ?? "Product", description: p?.description };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await db.product.findUnique({ where: { slug }, include: { occasions: true } });
  if (!p || !p.active) notFound();
  const [related, s] = await Promise.all([
    db.product.findMany({
      where: { active: true, id: { not: p.id }, OR: [{ type: p.type }, { occasions: { some: { id: { in: p.occasions.map((o) => o.id) } } } }] },
      select: cardSelect, take: 4,
    }),
    getSettings(),
  ]);
  const onSale = p.comparePrice && p.comparePrice > p.price;

  return (
    <>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 pt-8 pb-24 md:px-8 lg:grid-cols-2 lg:gap-16 lg:pt-12">
        <Reveal y={20}>
          <div className="sticky top-24 aspect-[4/5] overflow-hidden rounded-[28px]">
            <ProductImage image={p.image} type={p.type} name={p.name} />
          </div>
        </Reveal>
        <div className="lg:py-6">
          <nav className="mb-8 text-[13px] text-forest-900/50">
            <Link href="/shop" className="link-underline">Shop</Link> <span className="mx-1.5">/</span>
            <Link href={`/shop?type=${p.type}`} className="link-underline">{PRODUCT_TYPES[p.type]}</Link>
          </nav>
          <Reveal>
            <h1 className="text-5xl leading-[0.95] md:text-6xl">{p.name}</h1>
            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-2xl">{rs(p.price)}</span>
              {onSale && <span className="text-forest-900/40 line-through">{rs(p.comparePrice!)}</span>}
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-8 max-w-lg text-[17px] leading-relaxed text-forest-900/75">{p.description}</p>
            {p.occasions.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {p.occasions.map((o) => (
                  <Link key={o.id} href={`/occasions/${o.slug}`} className="rounded-full px-3.5 py-1.5 text-[13px] transition hover:opacity-80" style={{ backgroundColor: o.accent }}>{o.name}</Link>
                ))}
              </div>
            )}
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-10 space-y-3">
              <AddToCart product={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, type: p.type }} disabled={!p.inStock} />
              <a href={waLink(s.whatsapp, `Hi! I'd like to customise "${p.name}" (${rs(p.price)}). Here's what I have in mind: `)} target="_blank" rel="noreferrer"
                className="btn-ghost w-full py-4"><WhatsAppIcon className="h-4 w-4" /> Customise this on WhatsApp</a>
            </div>
          </Reveal>
          <Reveal delay={0.3}>
            <ul className="mt-12 divide-y divide-forest-900/10 border-y border-forest-900/10">
              {[
                [Truck, "Delivered across Lahore", "Same-day on orders before 2 pm. Choose your date at checkout."],
                [PenLine, "Free handwritten card", "Add your message at checkout and we'll write it out."],
                [Sparkles, "Made fresh to order", "Flowers may vary slightly by season — always just as lovely."],
              ].map(([Icon, t, d]) => {
                const I = Icon as typeof Truck;
                return (
                  <li key={t as string} className="flex gap-4 py-5">
                    <I className="mt-0.5 h-5 w-5 shrink-0 text-forest-600" strokeWidth={1.5} />
                    <div><div className="font-medium">{t as string}</div><div className="text-sm text-forest-900/60">{d as string}</div></div>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </section>
      {related.length > 0 && (
        <section className="bg-cream-50 py-20 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <h2 className="mb-12 text-4xl md:text-5xl">You might <span className="italic text-forest-600">also love</span></h2>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  );
}
