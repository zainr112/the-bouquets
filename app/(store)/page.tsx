import Link from "next/link";
import { db } from "@/lib/db";
import { deliveryAreas, getSettings } from "@/lib/settings";
import { getStall } from "@/lib/stall";
import { cardSelect } from "@/lib/queries";
import { rs, waLink } from "@/lib/format";
import FlowerCart from "@/components/store/FlowerCart";
import Reviews from "@/components/store/Reviews";
import { BouquetDoodle, CakeDoodle, BasketDoodle, GiftBoxDoodle, CardDoodle, BowDoodle, TagDoodle, Sticker, Sprig, BrandTag } from "@/components/store/Doodles";

function SectionHead({ eyebrow, title, sub, link, center }: { eyebrow?: string; title: string; sub?: string; link?: { href: string; label: string }; center?: boolean }) {
  return (
    <div className={`mb-10 flex gap-4 md:mb-14 ${center ? "flex-col items-center text-center" : "flex-wrap items-end justify-between"}`}>
      <div className={center ? "flex flex-col items-center" : ""}>
        {eyebrow && <div className="eyebrow mb-3 text-stone-500">{eyebrow}</div>}
        <h2 className="text-[34px] md:text-[46px]">{title}</h2>
        {sub && <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-forest-900/65">{sub}</p>}
      </div>
      {link && <Link href={link.href} className="text-[12px] uppercase tracking-[0.14em] underline underline-offset-[6px] hover:text-forest-600">{link.label}</Link>}
    </div>
  );
}

export default async function Home() {
  const stall = await getStall();
  const [occasions, trending, stores, s, reviews, byType] = await Promise.all([
    db.occasion.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, slug: true, tagline: true } }),
    stall.shelf.length
      ? db.product.findMany({ where: { active: true, id: { in: stall.shelf } }, select: cardSelect }).then((ps) => stall.shelf.map((id) => ps.find((p) => p.id === id)).filter((p) => !!p))
      : db.product.findMany({ where: { active: true, trending: true }, select: cardSelect, take: 4, orderBy: { updatedAt: "desc" } }),
    db.bakeryAccount.findMany({ where: { active: true, showOnSite: true }, orderBy: { branch: "asc" } }),
    getSettings(),
    db.review.findMany({ where: { visible: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], select: { id: true, name: true, rating: true, text: true, when: true } }),
    db.product.groupBy({ by: ["type"], where: { active: true }, _min: { price: true }, _count: true }),
  ]);
  const showReviews = reviews.length > 0 || !!s.googleReviewsUrl;
  const areas = deliveryAreas(s);
  const fees = areas.map((a) => a.fee);
  const feeRange = fees.length ? (Math.min(...fees) === Math.max(...fees) ? rs(fees[0]) : `${rs(Math.min(...fees))} – ${rs(Math.max(...fees))}`) : "";

  const categories = [
    { type: "BOUQUET", label: "Bouquets", note: "Hand-tied, wrapped your way", Art: BouquetDoodle, bg: "bg-blush-100" },
    { type: "CAKE", label: "Cakes", note: "Piped, bowed and personalised", Art: CakeDoodle, bg: "bg-cream-200" },
    { type: "BASKET", label: "Gift baskets", note: "Flowers, treats and more", Art: BasketDoodle, bg: "bg-sage-100" },
    { type: "BOX", label: "Gift boxes", note: "Blooms and chocolates, boxed", Art: GiftBoxDoodle, bg: "bg-butter-100" },
  ].map((c) => {
    const t = byType.find((b) => b.type === c.type);
    return { ...c, from: t?._min.price ?? null, count: t?._count ?? 0 };
  });

  const faqs: [string, string][] = [
    ["Where do you deliver?", "Anywhere within Lahore. The delivery charge depends on your area and is shown at checkout before you place the order."],
    ["When will my order arrive?", "Delivery timing depends on the order. Once you place it, we confirm the delivery date and time with you on WhatsApp."],
    ["How do I pay?", "By bank transfer. Account details are shown after you place your order; send us a screenshot of the transfer on WhatsApp and we will confirm."],
    ["Can I add my own gifts?", "Yes. Chocolates, perfume, a soft toy or cash for a money bouquet. Send them to us and we will build the arrangement around them."],
    ["Can I include a message?", "Yes. Every order includes a handwritten card with your message. Add it at checkout."],
    ...(stores.length ? [["Can I buy in person?", `A selection of ready-made pieces is available at ${stores.map((b) => `${b.name} ${b.branch}`).join(", ")}.`] as [string, string]] : []),
  ];

  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden border-b border-line">
        <div className="container-x grid items-center gap-12 py-12 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:py-20">
          <div>
            <div className="eyebrow text-stone-500">Florist &amp; gifting · Lahore</div>
            <h1 className="mt-5 text-[46px] leading-[1.02] sm:text-[58px] lg:text-[74px]">
              Flowers and gifts,<br /><em className="font-normal">made to order.</em>
            </h1>
            <p className="mt-2 font-script text-[30px] leading-none text-rose-700 md:text-[36px]">wrapped with love, by hand</p>
            <p className="mt-6 max-w-md text-[16px] leading-relaxed text-forest-900/70">
              Fresh bouquets, cakes and gift boxes, finished with satin ribbon, pearls and a handwritten card, and delivered across Lahore.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/shop" className="btn-primary whitespace-nowrap px-8 py-4">Shop the collection</Link>
              <Link href="/make-your-own" className="btn-ghost whitespace-nowrap px-8 py-4">Custom orders</Link>
            </div>
            {s.googleRating && (
              <div className="mt-9 text-[13px] text-stone-500">
                Rated <span className="text-forest-900">{s.googleRating}/5</span>{s.googleReviewCount ? ` from ${s.googleReviewCount} Google reviews` : " on Google"}
              </div>
            )}
          </div>
          <div className="relative mx-auto w-full max-w-[460px]">
            <div className="relative aspect-[4/5] bg-blush-100">
              <div className="absolute inset-4 border border-forest-900/15" />
              <BouquetDoodle className="absolute inset-x-[12%] top-[8%] h-[80%] w-[76%] text-forest-900" />
              <p className="absolute inset-x-0 bottom-[6%] text-center font-script text-[34px] leading-none text-forest-900/80">for someone special</p>
            </div>
            <Sticker className="absolute -left-2 -top-5 h-24 w-24 -rotate-12 drop-shadow-sm md:-left-10 md:-top-6 md:h-32 md:w-32" />
            <div className="absolute -right-1 bottom-16 rotate-[8deg] md:-right-6"><BrandTag /></div>
          </div>
        </div>
      </section>

      {/* Service strip */}
      <section className="border-b border-line bg-cream-50">
        <div className="container-x grid grid-cols-2 divide-line py-7 text-center md:grid-cols-4 md:divide-x">
          {[
            ["Delivery across Lahore", feeRange ? `Charges by area, ${feeRange}` : "Charges by area"],
            ["Made to order", "Arranged fresh for you"],
            ["Handwritten card", "Free with every order"],
            ["Bank transfer", "Simple, secure payment"],
          ].map(([t, d]) => (
            <div key={t} className="px-3 py-3">
              <div className="font-display text-[18px] leading-tight md:text-[20px]">{t}</div>
              <div className="mt-1 text-[12px] text-stone-500">{d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-x section-y">
        <SectionHead eyebrow="Shop" title="Shop by category" link={{ href: "/shop", label: "View all" }} />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 lg:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.type} href={`/shop?type=${c.type}`} className="group block">
              <div className={`relative grid aspect-[4/5] place-items-center overflow-hidden ${c.bg}`}>
                <c.Art className="h-[72%] w-[72%] text-forest-900 transition duration-500 group-hover:-rotate-2 group-hover:scale-[1.04]" />
                <span className="absolute inset-x-0 bottom-4 hidden text-center font-script md:block text-[22px] leading-none text-forest-900/70 md:text-[26px]">{c.note}</span>
              </div>
              <div className="mt-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2">
                <span className="font-display text-[22px] leading-none md:text-[24px]">{c.label}</span>
                {c.from != null && <span className="text-[13px] text-stone-500">from {rs(c.from)}</span>}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Flower cart */}
      {stall.show && trending.length > 0 && (
        <section id="stall" className="scroll-mt-24 overflow-hidden border-y border-line bg-cream-50 section-y">
          <div className="container-x">
            <SectionHead center eyebrow="Bestsellers" title="From the flower cart" sub="Our most-ordered pieces this week." />
            <FlowerCart products={trending} whatsapp={s.whatsapp} config={stall} />
          </div>
        </section>
      )}

      {/* Occasions */}
      {occasions.length > 0 && (
        <section className="container-x section-y">
          <SectionHead eyebrow="Occasions" title="Something for every occasion" />
          <ul className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {occasions.map((o) => (
              <li key={o.id} className="border-b border-line sm:odd:border-r lg:border-r lg:[&:nth-child(3n)]:border-r-0 sm:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r">
                <Link href={`/occasions/${o.slug}`} className="group flex items-center justify-between gap-4 py-6 sm:px-6">
                  <span>
                    <span className="block font-display text-[24px] leading-tight">{o.name}</span>
                    {o.tagline && <span className="mt-1 block text-[13px] text-stone-500">{o.tagline}</span>}
                  </span>
                  <span className="text-[18px] text-stone-500 transition group-hover:translate-x-1 group-hover:text-forest-900" aria-hidden>→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* The little things */}
      <section className="border-y border-line bg-blush-100/60">
        <div className="container-x section-y">
          <div className="mb-12 text-center">
            <Sprig className="mx-auto mb-4 h-5 w-28 text-rose-700" />
            <h2 className="text-[34px] md:text-[46px]">The little things</h2>
            <p className="mt-1 font-script text-[28px] text-rose-700">that make it ours</p>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
            {[
              { Art: BowDoodle, t: "Satin & pearls", d: "Every piece is tied off with satin ribbon and a pearl, by hand." },
              { Art: CardDoodle, t: "A handwritten card", d: "Your message, written out on one of our line-drawn cards. Always free." },
              { Art: TagDoodle, t: "Our black tag", d: "The little black tag means it was made in our studio in Lahore." },
              { Art: () => <Sticker className="mx-auto h-24 w-24" />, t: "Signed & sealed", d: "Sealed with our sticker: made with love, by Eeman Dar." },
            ].map(({ Art, t, d }) => (
              <div key={t} className="text-center">
                <div className="mx-auto grid h-28 place-items-center"><Art className="h-24 w-28 text-forest-900" /></div>
                <div className="mt-4 font-display text-[22px]">{t}</div>
                <p className="mx-auto mt-1 max-w-[240px] text-[14px] leading-relaxed text-forest-900/65">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Custom orders */}
      <section className="bg-forest-900 text-cream-100">
        <div className="container-x section-y grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <div className="eyebrow text-cream-100/50">Custom orders</div>
            <h2 className="mt-3 text-[34px] text-cream-50 md:text-[46px]">Made around your idea</h2>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed text-cream-100/70">
              Tell us the occasion, colours and budget, or send items to include, and we will design a piece around them.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/make-your-own" className="btn-light px-8 py-4">Start a custom order</Link>
              <a href={waLink(s.whatsapp, "Hi! I'd like to place a custom order.")} target="_blank" rel="noreferrer"
                className="btn border border-cream-100/30 px-8 py-4 text-cream-100 hover:bg-cream-100/10">Message on WhatsApp</a>
            </div>
          </div>
          <ol className="border-t border-cream-100/15">
            {[
              ["Share your brief", "Use the custom order form or message us. Reference photos help."],
              ["Receive a quote", "We suggest flowers and wrapping, confirm the price and agree a delivery time."],
              ["We deliver", "Made fresh and delivered within Lahore, with your card."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-6 border-b border-cream-100/15 py-6">
                <span className="font-display text-[22px] text-cream-100/40">0{i + 1}</span>
                <div>
                  <div className="font-display text-[22px] text-cream-50">{t}</div>
                  <p className="mt-1 text-[14px] leading-relaxed text-cream-100/60">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Reviews */}
      {showReviews && (
        <section id="reviews" className="scroll-mt-24 container-x section-y">
          <SectionHead center eyebrow="Reviews" title="What our customers say" />
          <Reviews reviews={reviews} url={s.googleReviewsUrl} rating={s.googleRating} count={s.googleReviewCount} />
        </section>
      )}

      {/* Delivery & FAQ */}
      <section id="delivery" className="scroll-mt-24 border-t border-line bg-cream-50">
        <div className="container-x section-y grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <div>
            <div className="eyebrow mb-3 text-stone-500">Delivery</div>
            <h2 className="text-[34px] md:text-[46px]">Delivery charges</h2>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-forest-900/65">
              We deliver across Lahore. Charges depend on the area. Your area not listed? <a href={waLink(s.whatsapp, "Hi! Do you deliver to ")} target="_blank" rel="noreferrer" className="underline underline-offset-2">Message us</a>.
            </p>
            {areas.length > 0 && (
              <ul className="mt-8 grid border-t border-line text-[14px] sm:grid-cols-2 sm:gap-x-8">
                {areas.map((a) => (
                  <li key={a.name} className="flex justify-between border-b border-line py-3">
                    <span>{a.name}</span>
                    <span className="tabular-nums text-forest-900/70">{a.fee ? rs(a.fee) : "Free"}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <div className="eyebrow mb-3 text-stone-500">FAQ</div>
            <h2 className="text-[34px] md:text-[46px]">Questions</h2>
            <div className="mt-8 border-t border-line">
              {faqs.map(([q, a]) => (
                <details key={q} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[16px] [&::-webkit-details-marker]:hidden">
                    {q}
                    <span className="text-[20px] leading-none text-stone-500 transition group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="pb-6 pr-8 text-[15px] leading-relaxed text-forest-900/65">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stores */}
      {stores.length > 0 && (
        <section id="stores" className="scroll-mt-24 container-x section-y">
          <SectionHead eyebrow="In store" title="Buy in person" sub="A selection of our ready-made bouquets and gifts is available at these bakeries in Lahore." />
          <div className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {stores.map((b) => (
              <div key={b.id} className="border-b border-line py-6 sm:pr-6">
                <div className="font-display text-[24px] leading-tight">{b.name}</div>
                <div className="mt-1 text-[13px] uppercase tracking-[0.12em] text-stone-500">{b.branch}</div>
                {b.address && <div className="mt-3 text-[14px] text-forest-900/65">{b.address}</div>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* About */}
      <section id="about" className="scroll-mt-24 border-t border-line bg-cream-200/50">
        <Sticker className="mx-auto -mb-6 mt-12 h-20 w-20 md:mt-16" />
        <div className="container-x section-y mx-auto max-w-3xl text-center">
          <div className="eyebrow text-stone-500">About us</div>
          <p className="mt-6 font-display text-[26px] leading-snug md:text-[34px]">
            &ldquo;Every bouquet, cake and gift box we send is wrapped as if it were going to someone we love. Thank you for letting us be part of your occasions.&rdquo;
          </p>
          <div className="mt-6 font-script text-[44px] leading-none text-rose-700">Eeman Dar</div>
          <div className="mt-1 text-[12px] uppercase tracking-[0.16em] text-stone-500">Founder, The Bouquets</div>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={waLink(s.whatsapp, "Hi! Could you help me choose a gift?")} target="_blank" rel="noreferrer" className="btn-primary px-8 py-4">Ask us on WhatsApp</a>
            <a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noreferrer" className="btn-ghost px-8 py-4">Instagram @{s.instagram}</a>
          </div>
        </div>
      </section>
    </>
  );
}
