import Link from "next/link";
import { ArrowRight, Banknote, ChevronDown, Clock, Flower2, MapPin, PenLine, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { cardSelect } from "@/lib/queries";
import { rs, waLink } from "@/lib/format";
import Hero from "@/components/store/Hero";
import Stall from "@/components/store/Stall";
import OccasionTags from "@/components/store/OccasionTags";
import Reviews from "@/components/store/Reviews";
import { Reveal } from "@/components/store/Reveal";
import ProductArt from "@/components/store/ProductArt";
import { InstagramIcon, WhatsAppIcon } from "@/components/store/icons";

function SectionHead({ title, sub, link }: { title: string; sub?: string; link?: { href: string; label: string } }) {
  return (
    <Reveal y={12}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
        <div>
          <h2 className="text-4xl leading-tight md:text-5xl">{title}</h2>
          {sub && <p className="mt-2 max-w-xl text-forest-900/60">{sub}</p>}
        </div>
        {link && (
          <Link href={link.href} className="group flex items-center gap-1.5 text-sm font-medium text-forest-700 hover:text-forest-900">
            {link.label} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
    </Reveal>
  );
}

export default async function Home() {
  const [occasions, trending, stores, s, reviews, byType] = await Promise.all([
    db.occasion.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, slug: true, accent: true } }),
    db.product.findMany({ where: { active: true, trending: true }, select: cardSelect, take: 4, orderBy: { updatedAt: "desc" } }),
    db.bakeryAccount.findMany({ where: { active: true, showOnSite: true }, orderBy: { branch: "asc" } }),
    getSettings(),
    db.review.findMany({ where: { visible: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], select: { id: true, name: true, rating: true, text: true, when: true } }),
    db.product.groupBy({ by: ["type"], where: { active: true }, _min: { price: true }, _count: true }),
  ]);
  const showReviews = reviews.length > 0 || !!s.googleReviewsUrl;
  const fee = Number(s.deliveryFee) || 0;
  const freeOver = Number(s.freeDeliveryOver) || 0;
  const minPrice = (type: string) => byType.find((t) => t.type === type)?._min.price;

  const categories = [
    { type: "BOUQUET", label: "Bouquets" },
    { type: "CAKE", label: "Cakes" },
    { type: "BASKET", label: "Gift baskets" },
    { type: "BOX", label: "Gift boxes" },
  ];

  const faqs = [
    ["Do you deliver outside Lahore?", "Not at the moment. We deliver anywhere within Lahore only."],
    ["Can I get same-day delivery?", "Yes. Order before 2 pm and we'll deliver the same day, subject to availability. For custom pieces, message us as early as you can."],
    ["Can I add my own gifts to a bouquet or basket?", "Yes. Chocolates, perfume, a teddy, cash for a money bouquet — drop them off or send them to us and we'll build the arrangement around them. Message us on WhatsApp to plan it."],
    ["How do I pay?", "Cash on delivery or bank transfer. If you choose bank transfer, we'll share account details after you order."],
    ["Can I include a message?", "Yes. Every order comes with a free card, handwritten with your message. Add it at checkout."],
    ...(stores.length ? [["Can I buy in person?", `Yes. A selection of our ready-made pieces is available at ${stores.map((b) => `${b.name} ${b.branch}`).join(", ")}.`]] : []),
  ];

  return (
    <>
      <Hero whatsapp={s.whatsapp} rating={s.googleRating} reviewCount={s.googleReviewCount} reviewsUrl={s.googleReviewsUrl} hasStores={stores.length > 0} />

      {/* Trust bar */}
      <section className="border-b border-forest-900/10 bg-cream-50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-8 md:px-8 lg:grid-cols-4">
          {[
            [Truck, "Same-day delivery", "Order before 2 pm, anywhere in Lahore"],
            [Flower2, "Made to order", "Fresh flowers, arranged on the day"],
            [PenLine, "Free card message", "Handwritten, in your words"],
            [Banknote, "Pay on delivery", "Cash or bank transfer"],
          ].map(([I, t, d]) => {
            const Icon = I as typeof Truck;
            return (
              <div key={t as string} className="flex items-start gap-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-forest-600" strokeWidth={1.6} />
                <div><div className="text-sm font-medium">{t as string}</div><div className="text-[13px] text-forest-900/55">{d as string}</div></div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Occasions */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-24">
        <SectionHead title="Shop by occasion" link={{ href: "/shop", label: "View all products" }} />
        <OccasionTags occasions={occasions} />
      </section>

      {/* Bestsellers stall */}
      {trending.length > 0 && (
        <section className="overflow-hidden bg-cream-50 py-20 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <SectionHead title="This week’s bestsellers" sub="Our most-ordered pieces right now." link={{ href: "/trending", label: "See all bestsellers" }} />
            <Stall products={trending} whatsapp={s.whatsapp} />
          </div>
        </section>
      )}

      {/* Categories with starting prices */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-24">
        <SectionHead title="Shop by category" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
          {categories.map((c, i) => {
            const from = minPrice(c.type);
            const count = byType.find((t) => t.type === c.type)?._count ?? 0;
            return (
              <Reveal key={c.type} delay={i * 0.06} y={14}>
                <Link href={`/shop?type=${c.type}`} className="group block">
                  <div className="aspect-[4/5] overflow-hidden rounded-2xl">
                    <div className="h-full w-full transition duration-700 group-hover:scale-[1.04]">
                      <ProductArt type={c.type} seed={c.label + "x"} className="h-full w-full" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <span className="font-display text-2xl">{c.label}</span>
                    <span className="text-xs text-forest-900/50">{count} items</span>
                  </div>
                  {from != null && <div className="text-sm text-forest-900/60">From {rs(from)}</div>}
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Custom orders */}
      <section className="bg-forest-900 text-cream-100">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:px-8 md:py-24 lg:grid-cols-2 lg:gap-20">
          <Reveal y={12}>
            <h2 className="text-4xl leading-tight md:text-5xl">Custom orders</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-cream-100/70">
              Want something specific? Tell us the occasion, colours and budget, or send us items to include — chocolates, perfume, a teddy, cash for Eidi — and we&rsquo;ll make it for you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/make-your-own" className="btn-light px-7 py-4">Start a custom order</Link>
              <a href={waLink(s.whatsapp, "Hi! I'd like to make a custom order.")} target="_blank" rel="noreferrer"
                className="btn border border-cream-100/25 px-7 py-4 text-cream-100 hover:bg-cream-100/10"><WhatsAppIcon className="h-4 w-4" /> WhatsApp us</a>
            </div>
          </Reveal>
          <ol className="divide-y divide-cream-100/10 border-y border-cream-100/10">
            {[
              ["Send us your idea", "Fill in the custom order form or message us on WhatsApp. Photos of what you like help."],
              ["Get a quote", "We suggest flowers and wrapping, confirm the price and fix a delivery date."],
              ["We deliver", "Made fresh and delivered anywhere in Lahore, with your card message."],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08} y={10}>
                <li className="flex gap-5 py-6">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-cream-100/25 text-sm">{i + 1}</span>
                  <div>
                    <div className="text-lg font-medium">{t}</div>
                    <p className="mt-1 text-cream-100/60">{d}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Reviews */}
      {showReviews && (
        <section id="reviews" className="scroll-mt-24 bg-cream-50 py-20 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <SectionHead title="What our customers say" />
            <Reviews reviews={reviews} url={s.googleReviewsUrl} rating={s.googleRating} count={s.googleReviewCount} />
          </div>
        </section>
      )}

      {/* Delivery & FAQ */}
      <section id="delivery" className="mx-auto grid max-w-7xl scroll-mt-24 gap-12 px-5 py-20 md:px-8 md:py-24 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <Reveal y={12}>
          <h2 className="text-4xl leading-tight md:text-5xl">Delivery</h2>
          <dl className="mt-6 divide-y divide-forest-900/10 border-y border-forest-900/10 text-[15px]">
            {[
              [Truck, "Delivery charge", fee ? `${rs(fee)}${freeOver ? ` · free on orders over ${rs(freeOver)}` : ""}` : "Free"],
              [Clock, "Same-day cut-off", "Order before 2 pm"],
              [MapPin, "Where we deliver", "Anywhere in Lahore"],
              [Banknote, "Payment", "Cash on delivery or bank transfer"],
            ].map(([I, k, v]) => {
              const Icon = I as typeof Truck;
              return (
                <div key={k as string} className="flex items-start gap-3 py-4">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-forest-600" strokeWidth={1.6} />
                  <dt className="w-36 shrink-0 text-forest-900/60">{k as string}</dt>
                  <dd className="font-medium">{v as string}</dd>
                </div>
              );
            })}
          </dl>
        </Reveal>
        <Reveal y={12} delay={0.08}>
          <h2 className="text-4xl leading-tight md:text-5xl">Questions</h2>
          <div className="mt-6 divide-y divide-forest-900/10 border-y border-forest-900/10">
            {faqs.map(([q, a]) => (
              <details key={q} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                  {q}
                  <ChevronDown className="h-4 w-4 shrink-0 text-forest-900/50 transition group-open:rotate-180" />
                </summary>
                <p className="pb-5 pr-8 text-[15px] leading-relaxed text-forest-900/65">{a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Stores */}
      {stores.length > 0 && (
        <section id="stores" className="scroll-mt-24 bg-sage-100 py-20 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <SectionHead title="Buy in store" sub="A selection of our ready-made bouquets and gifts is available at these bakeries in Lahore." />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {stores.map((b, i) => (
                <Reveal key={b.id} delay={i * 0.06} y={12}>
                  <div className="flex h-full gap-4 rounded-2xl bg-cream-50 p-6">
                    <MapPin className="mt-1 h-5 w-5 shrink-0 text-forest-600" strokeWidth={1.6} />
                    <div>
                      <div className="font-display text-2xl leading-tight">{b.name}</div>
                      <div className="text-sm font-medium text-forest-700">{b.branch}</div>
                      {b.address && <div className="mt-2 text-sm text-forest-900/55">{b.address}</div>}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact band */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-24">
        <Reveal y={12}>
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-forest-900/10 bg-cream-50 p-8 md:flex-row md:items-center md:p-12">
            <div>
              <h2 className="text-3xl leading-tight md:text-4xl">Not sure what to get?</h2>
              <p className="mt-2 text-forest-900/60">Message us with the occasion and your budget and we&rsquo;ll suggest something.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={waLink(s.whatsapp, "Hi! Could you help me choose a gift?")} target="_blank" rel="noreferrer" className="btn-primary px-6 py-3.5"><WhatsAppIcon className="h-4 w-4" /> WhatsApp</a>
              <a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noreferrer" className="btn-ghost px-6 py-3.5"><InstagramIcon className="h-4 w-4" /> @{s.instagram}</a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
