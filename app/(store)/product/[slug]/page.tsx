import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { cardSelect } from "@/lib/queries";
import { rs, PRODUCT_TYPES, waLink } from "@/lib/format";
import ProductImage from "@/components/store/ProductImage";
import AddToCart from "@/components/store/AddToCart";
import { ProductGrid } from "@/components/store/ProductCard";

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
      <section className="container-x grid gap-8 pt-6 pb-20 md:pt-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <div className="aspect-[4/5] overflow-hidden bg-cream-200 lg:sticky lg:top-28">
            <ProductImage image={p.image} type={p.type} name={p.name} />
          </div>
        </div>
        <div className="lg:py-4">
          <nav className="mb-6 text-[12px] uppercase tracking-[0.12em] text-stone-500">
            <Link href="/shop" className="hover:text-forest-900">Shop</Link> <span className="mx-1.5">/</span>
            <Link href={`/shop?type=${p.type}`} className="hover:text-forest-900">{PRODUCT_TYPES[p.type]}</Link>
          </nav>
          <h1 className="text-[38px] md:text-[52px]">{p.name}</h1>
          <div className="mt-4 flex items-baseline gap-3 text-[20px]">
            <span>{rs(p.price)}</span>
            {onSale && <span className="text-[16px] text-stone-500 line-through">{rs(p.comparePrice!)}</span>}
          </div>
          <p className="mt-7 max-w-lg text-[16px] leading-relaxed text-forest-900/75">{p.description}</p>
          {p.occasions.length > 0 && (
            <div className="mt-6 text-[14px] text-stone-500">
              Suitable for{" "}
              {p.occasions.map((o, i) => (
                <span key={o.id}>{i > 0 && ", "}<Link href={`/occasions/${o.slug}`} className="text-forest-900 underline underline-offset-2">{o.name}</Link></span>
              ))}
            </div>
          )}
          <div className="mt-9 space-y-3">
            <AddToCart product={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, type: p.type }} disabled={!p.inStock} />
            <a href={waLink(s.whatsapp, `Hi! I'd like to customise "${p.name}" (${rs(p.price)}). What I have in mind: `)} target="_blank" rel="noreferrer"
              className="btn-ghost w-full py-4">Customise on WhatsApp</a>
          </div>
          <div className="mt-10 border-t border-line">
            {[
              ["Delivery", "Delivered within Lahore. The charge depends on your area and is shown at checkout. We confirm the delivery time with you on WhatsApp."],
              ["Payment", "Bank transfer. Account details are shown once you place your order."],
              ["Card message", "A handwritten card is included free. Add your message at checkout."],
              ["Freshness", "Made to order. Flowers may vary slightly by season while keeping the same style and value."],
            ].map(([t, d], i) => (
              <details key={t} className="group border-b border-line" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[13px] uppercase tracking-[0.12em] [&::-webkit-details-marker]:hidden">
                  {t}<span className="text-[18px] leading-none text-stone-500 transition group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="pb-5 text-[14px] leading-relaxed text-forest-900/70">{d}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="border-t border-line bg-cream-50">
          <div className="container-x section-y">
            <h2 className="mb-10 text-[30px] md:text-[40px]">You may also like</h2>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  );
}
