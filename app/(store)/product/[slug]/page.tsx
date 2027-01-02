import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { deliveryFee, getSettings } from "@/lib/settings";
import { cardSelect } from "@/lib/queries";
import { rs, PRODUCT_TYPES, waLink, FAVOUR_MIN } from "@/lib/format";
import ProductImage from "@/components/store/ProductImage";
import AddToCart from "@/components/store/AddToCart";
import { ProductGrid, SaveHeart } from "@/components/store/ProductCard";
import ShareButton from "@/components/store/ShareButton";
import { Leaf, MessageCircle, Truck } from "lucide-react";
import { SITE_URL, SITE_NAME, jsonLd } from "@/lib/site";
import ProductReviews, { Stars } from "@/components/store/ProductReviews";
import { parseCutoff, payLine, payOptions, promiseLine } from "@/lib/order-options";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await db.product.findUnique({ where: { slug: (await params).slug } });
  if (!p) return { title: "Product" };
  const kind = (PRODUCT_TYPES[p.type] ?? "Gift").toLowerCase();
  const description = `${p.name}, ${rs(p.price)}. ${p.description ? p.description.slice(0, 120).trim() + " " : ""}Order this ${kind} online with delivery anywhere in Lahore.`;
  return {
    title: `${p.name}: ${PRODUCT_TYPES[p.type] ?? "Gift"} delivery in Lahore`,
    description,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { type: "website", title: `${p.name} | ${SITE_NAME} Lahore`, description, url: `/product/${p.slug}`, ...(p.image ? { images: [{ url: p.image, alt: p.name }] } : {}) },
  };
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
  const rsel = { id: true, name: true, rating: true, text: true, when: true, photo: true } as const;
  const [reviews, photos] = await Promise.all([
    db.review.findMany({ where: { productId: p.id, visible: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], select: rsel, take: 24 }),
    db.customerPhoto.findMany({ where: { productId: p.id, visible: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], select: { id: true, image: true, caption: true }, take: 12 }),
  ]);
  const shop = reviews.length ? [] : await db.review.findMany({ where: { visible: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], select: rsel, take: 3 });
  const avg = reviews.length ? reviews.reduce((n, x) => n + x.rating, 0) / reviews.length : 0;
  const onSale = p.comparePrice && p.comparePrice > p.price;
  const fee = deliveryFee(s);
  const pay = payOptions(s), promise = promiseLine(parseCutoff(s.sameDayCutoff));

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description || `${p.name} from ${SITE_NAME}, delivered in Lahore.`,
    category: PRODUCT_TYPES[p.type],
    url: `${SITE_URL}/product/${p.slug}`,
    ...(p.image ? { image: p.image.startsWith("http") ? p.image : `${SITE_URL}${p.image}` } : {}),
    brand: { "@type": "Brand", name: SITE_NAME },
    // Only reviews of this product count here (shop reviews are not about it).
    ...(reviews.length
      ? {
          aggregateRating: { "@type": "AggregateRating", ratingValue: Number(avg.toFixed(1)), reviewCount: reviews.length, bestRating: 5, worstRating: 1 },
          review: reviews.slice(0, 5).map((x) => ({ "@type": "Review", reviewRating: { "@type": "Rating", ratingValue: x.rating, bestRating: 5 }, author: { "@type": "Person", name: x.name }, reviewBody: x.text })),
        }
      : {}),
    offers: {
      "@type": "Offer",
      price: p.price,
      priceCurrency: "PKR",
      availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/product/${p.slug}`,
      seller: { "@id": `${SITE_URL}/#business` },
      areaServed: { "@type": "City", name: "Lahore" },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: fee, currency: "PKR" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "PK" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          // TODO(Zain): days to make the order, and days on the road. Same or next day assumed.
          handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
        },
      },
      // Made to order and perishable: no change-of-mind returns (damaged orders are put right, see /policies).
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "PK",
        returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
        merchantReturnLink: `${SITE_URL}/policies#returns`,
      },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(productLd)} />
      <section className="pb-16 md:pb-20 lg:container-x lg:grid lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pt-10">
        {/* the photo: edge to edge on phones, a rounded frame that stays in view on computers */}
        <div className="relative">
          <div data-hero-photo className="relative aspect-[4/5] max-h-[66vh] w-full overflow-hidden bg-cream-200 lg:sticky lg:top-28 lg:max-h-none lg:rounded-[26px]">
            <ProductImage image={p.image} type={p.type} name={p.name} sizes="(max-width: 1024px) 100vw, 55vw" eager />
            <div className="absolute right-4 top-4 flex gap-2">
              <SaveHeart id={p.id} name={p.name} className="h-10 w-10" />
              <ShareButton title={p.name} className="grid h-10 w-10 place-items-center rounded-full bg-cream-50/90 text-forest-900 backdrop-blur transition hover:bg-white" />
            </div>
            {(!p.inStock || onSale) && <span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[10.5px] uppercase tracking-[0.16em] ${!p.inStock ? "bg-cream-50/95" : "bg-wine-800 text-cream-50"}`}>{!p.inStock ? "Sold out" : "Sale"}</span>}
          </div>
        </div>
        {/* the details: on phones a panel that rises over the bottom of the photo */}
        <div className="relative z-10 -mt-7 rounded-t-[28px] bg-cream-100 px-5 pt-3 md:px-10 lg:mt-0 lg:rounded-none lg:bg-transparent lg:px-0 lg:py-2">
          <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-forest-900/15 lg:hidden" aria-hidden />
          <nav className="mb-3 text-[11px] uppercase tracking-[0.2em] text-gold-500">
            <Link href={`/shop?type=${p.type}`} className="hover:text-forest-900">{PRODUCT_TYPES[p.type]}</Link> <span className="mx-1 text-forest-900/25">·</span> Made to order in Lahore
          </nav>
          <h1 className="text-[36px] leading-[1.02] md:text-[52px]">{p.name}</h1>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-[28px] md:text-[32px]">{rs(p.price)}</span>
              {p.type === "FAVOURS" && <span className="text-[14px] text-stone-500">each, minimum {FAVOUR_MIN}</span>}
              {onSale && <span className="text-[17px] text-stone-500 line-through">{rs(p.comparePrice!)}</span>}
            </div>
            {reviews.length > 0 ? (
              <a href="#reviews" className="inline-flex items-center gap-2 text-[13.5px] text-forest-900/80 hover:text-forest-900"><Stars n={avg} /> {avg.toFixed(1)} <span className="text-stone-500 underline underline-offset-2">{reviews.length} review{reviews.length > 1 ? "s" : ""}</span></a>
            ) : s.googleRating ? (
              <a href={s.googleReviewsUrl || "#reviews"} target={s.googleReviewsUrl ? "_blank" : undefined} rel="noreferrer" className="inline-flex items-center gap-2 text-[13.5px] text-forest-900/80 hover:text-forest-900"><Stars n={Number(s.googleRating) || 0} /> <span className="text-stone-500 underline underline-offset-2">{s.googleRating} on Google{s.googleReviewCount ? ` (${s.googleReviewCount})` : ""}</span></a>
            ) : null}
          </div>
          {p.description && <p className="mt-5 max-w-lg text-[15.5px] leading-relaxed text-forest-900/75">{p.description}</p>}
          {p.occasions.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {p.occasions.map((o) => <Link key={o.id} href={`/occasions/${o.slug}`} className="rounded-full border border-forest-900/15 bg-white px-3.5 py-1.5 text-[12.5px] text-forest-900/80 transition hover:border-forest-900/40">{o.name}</Link>)}
            </div>
          )}
          {promise && <p className="mt-6 flex items-center gap-2 text-[13.5px] text-forest-600"><span className="h-2 w-2 animate-pulse rounded-full bg-forest-600" aria-hidden />{promise}</p>}
          <div className="mt-6 space-y-3">
            <AddToCart product={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, type: p.type }} disabled={!p.inStock} />
            <a href={waLink(s.whatsapp, p.type === "FAVOURS"
              ? `Hi! I'd like favours like "${p.name}" (${rs(p.price)} each). How many: , event and date: , colours: `
              : `Hi! I'd like to customise "${p.name}" (${rs(p.price)}). What I have in mind: `)} target="_blank" rel="noreferrer"
              className="btn-ghost w-full py-4">Customise on WhatsApp</a>
          </div>
          <ul className="mt-6 grid grid-cols-3 gap-2 text-center text-[11.5px] leading-snug text-forest-900/70">
            <li className="rounded-2xl bg-white px-2 py-3.5"><Truck className="mx-auto mb-1.5 h-[18px] w-[18px] text-gold-500" strokeWidth={1.5} />{rs(fee)} across Lahore</li>
            <li className="rounded-2xl bg-white px-2 py-3.5"><Leaf className="mx-auto mb-1.5 h-[18px] w-[18px] text-gold-500" strokeWidth={1.5} />Made fresh to order</li>
            <li className="rounded-2xl bg-white px-2 py-3.5"><MessageCircle className="mx-auto mb-1.5 h-[18px] w-[18px] text-gold-500" strokeWidth={1.5} />Confirmed on WhatsApp</li>
          </ul>
          <div className="mt-8 border-t border-line">
            {[
              ["Delivery", `${promise ? `${promise} ` : ""}Delivered anywhere in Lahore for ${rs(fee)}, held upright and handled like glass so it arrives just as we wrapped it. You pick the date and time of day at checkout, and we confirm it on WhatsApp.`],
              ["Payment", `${payLine(pay)} Payment details are shown once you place your order.`],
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
      <ProductReviews reviews={reviews} photos={photos} shop={shop} google={{ url: s.googleReviewsUrl, rating: s.googleRating, count: s.googleReviewCount }} />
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
