import Link from "next/link";
import { ArrowRight, Banknote, ChevronDown, Clock, Flower2, MapPin, PenLine, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { getStall } from "@/lib/stall";
import { cardSelect } from "@/lib/queries";
import { rs, waLink } from "@/lib/format";
import Hero from "@/components/store/Hero";
import Stall from "@/components/store/Stall";
import OccasionTags from "@/components/store/OccasionTags";
import Reviews from "@/components/store/Reviews";
import { Reveal, RiseText } from "@/components/store/Reveal";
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
  const stall = await getStall();
  const [occasions, trending, stores, s, reviews, byType] = await Promise.all([
    db.occasion.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, slug: true, accent: true } }),
    stall.shelf.length
      ? db.product.findMany({ where: { active: true, id: { in: stall.shelf } }, select: cardSelect }).then((ps) => stall.shelf.map((id) => ps.find((p) => p.id === id)).filter((p) => !!p))
      : db.product.findMany({ where: { active: true, trending: true }, select: cardSelect, take: 4, orderBy: { updatedAt: "desc" } }),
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
    { type: "BOUQUET", label: "Bouquets", bg: "bg-blush-200" },
    { type: "CAKE", label: "Cakes", bg: "bg-butter-200" },
    { type: "BASKET", label: "Gift baskets", bg: "bg-sage-200" },
    { type: "BOX", label: "Gift boxes", bg: "bg-lilac-200" },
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
      <section className="border-y border-forest-900/10 bg-cream-50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-8 md:px-8 lg:grid-cols-4">
          {[
            [Truck, "Same-day delivery", "Order before 2 pm, anywhere in Lahore", "bg-blush-200 text-rose-700"],
            [Flower2, "Made to order", "Fresh flowers, arranged on the day", "bg-sage-200 text-forest-700"],
            [PenLine, "Free card message", "Handwritten, in your words", "bg-butter-200 text-gold-500"],
            [Banknote, "Pay on delivery", "Cash or bank transfer", "bg-lilac-200 text-[#6b5a8e]"],
          ].map(([I, t, d, c]) => {
            const Icon = I as typeof Truck;
            return (
              <div key={t as string} className="flex items-center gap-3">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${c as string}`}><Icon className="h-5 w-5" strokeWidth={1.7} /></span>
                <div><div className="text-sm font-medium">{t as string}</div><div className="text-[13px] text-forest-900/55">{d as string}</div></div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Occasions */}
      <section className="bg-gradient-to-b from-blush-100 to-cream-100 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mb-12 flex flex-col items-center text-center">
            <Reveal y={10}><span className="eyebrow rounded-full bg-blush-200 px-4 py-1.5 text-rose-700">Shop by occasion</span></Reveal>
            <h2 className="mt-5 max-w-2xl text-5xl leading-[0.95] md:text-6xl">
              <RiseText text="A little something" /><br /><RiseText text="for every moment." className="italic text-rose-700" delay={0.2} />
            </h2>
            <Reveal delay={0.2}><p className="mt-5 max-w-md text-forest-900/65">Birthdays, anniversaries, nikkahs, Eid, or just because.</p></Reveal>
          </div>
          <OccasionTags occasions={occasions} />
        </div>
      </section>

      {/* Bestsellers stall */}
      {stall.show && trending.length > 0 && (
        <section id="stall" className="scroll-mt-24 overflow-hidden bg-cream-50 py-20 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <SectionHead title="This week’s bestsellers" sub="Our most-ordered pieces right now." link={{ href: "/trending", label: "See all bestsellers" }} />
            <Stall products={trending} whatsapp={s.whatsapp} config={stall} />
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
                <Link href={`/shop?type=${c.type}`} className={`group block rounded-3xl p-3 pb-4 transition duration-300 hover:-translate-y-1 ${c.bg}`}>
                  <div className="aspect-[4/5] overflow-hidden rounded-2xl">
                    <div className="h-full w-full transition duration-700 group-hover:scale-[1.04]">
                      <ProductArt type={c.type} seed={c.label + "x"} className="h-full w-full" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-2 px-1">
                    <span className="font-display text-2xl">{c.label}</span>
                    <span className="text-xs text-forest-900/55">{count} items</span>
                  </div>
                  {from != null && <div className="px-1 text-sm text-forest-900/70">From {rs(from)}</div>}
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
            <h2 className="text-4xl leading-tight md:text-5xl">Custom orders, <span className="italic text-blush-300">made your way.</span></h2>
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
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-display text-lg text-forest-900 ${["bg-blush-300", "bg-butter-200", "bg-sage-300"][i]}`}>{i + 1}</span>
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
        <section id="reviews" className="scroll-mt-24 bg-butter-100 py-20 md:py-24">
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
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" strokeWidth={1.6} />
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
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-blush-200 via-peach-200 to-butter-200 p-8 md:flex-row md:items-center md:p-12">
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

      {/* A note from the owner */}
      <section id="from-eeman" className="scroll-mt-24 bg-gradient-to-b from-cream-100 to-blush-100 px-5 pt-4 pb-24 md:px-8 md:pb-32">
        <Reveal y={20}>
          <div className="relative mx-auto max-w-3xl">
            <div aria-hidden className="absolute -top-4 -left-3 h-20 w-20 rounded-full bg-butter-200 md:-left-8 md:h-24 md:w-24" />
            <div aria-hidden className="absolute -right-3 -bottom-5 h-24 w-24 rounded-full bg-sage-200 md:-right-8 md:h-32 md:w-32" />
            <div className="relative -rotate-1 rounded-[28px] bg-cream-50 px-7 py-10 shadow-[0_24px_50px_-28px_rgba(18,40,29,0.45)] md:px-14 md:py-14">
              <span aria-hidden className="absolute -top-3 left-1/2 h-7 w-28 -translate-x-1/2 rotate-2 rounded-sm bg-blush-300/80" />
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-blush-200 font-display text-2xl text-rose-700">E</span>
                <div>
                  <div className="eyebrow text-rose-700">A note from the owner</div>
                  <h2 className="mt-1 text-3xl leading-tight md:text-4xl">Hi, I&rsquo;m <span className="whitespace-nowrap">Eeman <span aria-hidden>🌸</span></span></h2>
                </div>
              </div>
              <div className="mt-7 space-y-4 text-[17px] leading-relaxed text-forest-900/80">
                <p>
                  Every bouquet, cake and gift box that leaves The Bouquets is wrapped as if it&rsquo;s going to someone I love, because to you, it is.
                </p>
                <p>
                  Thank you for letting us be a small part of your birthdays, nikkahs, Eid mornings and all the little &ldquo;just because&rdquo; days in between. Seeing your messages and photos when a gift lands at the door is honestly my favourite part of the day.
                </p>
                <p>
                  If you ever want something a little different, message me. I love a new idea.
                </p>
              </div>
              <div className="mt-8">
                <div className="text-forest-900/60">With love (and far too much ribbon),</div>
                <div className="mt-1 font-display text-4xl italic text-rose-700 md:text-5xl">Eeman Dar</div>
                <div className="mt-1 text-sm text-forest-900/55">Founder, The Bouquets</div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
