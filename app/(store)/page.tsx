import Link from "next/link";
import { db } from "@/lib/db";
import { getSettings, rewards } from "@/lib/settings";
import { getStall } from "@/lib/stall";
import { cardSelect } from "@/lib/queries";
import { rs, waLink } from "@/lib/format";
import FlowerCart from "@/components/store/FlowerCart";
import ShopStock from "@/components/store/ShopStock";
import { shopShelves } from "@/lib/finance";
import { resolveSeason } from "@/lib/seasons";
import Reviews from "@/components/store/Reviews";
import { Bloom, Sprig } from "@/components/store/Doodles";
import { ProductGrid } from "@/components/store/ProductCard";

function Heading({ eyebrow, title, italic, link }: { eyebrow: string; title: string; italic?: string; link?: { href: string; label: string } }) {
  return (
    <div className="mb-10 flex flex-col items-center text-center md:mb-14">
      <Sprig className="mb-4 h-5 w-28 text-gold-500" />
      <div className="eyebrow mb-3 text-stone-500">{eyebrow}</div>
      <h2 className="text-[36px] md:text-[52px]">{title}{italic && <> <em className="font-normal text-wine-700">{italic}</em></>}</h2>
      {link && <Link href={link.href} className="mt-4 text-[12px] uppercase tracking-[0.16em] underline underline-offset-[6px] hover:text-wine-700">{link.label}</Link>}
    </div>
  );
}

export default async function Home() {
  const stall = await getStall();
  const [trending, s, reviews, byType, hot, photos, shops] = await Promise.all([
    stall.shelf.length
      ? db.product.findMany({ where: { active: true, id: { in: stall.shelf } }, select: cardSelect }).then((ps) => stall.shelf.map((id) => ps.find((p) => p.id === id)).filter((p) => !!p))
      : db.product.findMany({ where: { active: true, trending: true }, select: cardSelect, take: 4, orderBy: { updatedAt: "desc" } }),
    getSettings(),
    db.review.findMany({ where: { visible: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], select: { id: true, name: true, rating: true, text: true, when: true } }),
    db.product.groupBy({ by: ["type"], where: { active: true }, _min: { price: true }, _count: true }),
    db.product.findMany({ where: { active: true, trending: true }, select: cardSelect, take: 8, orderBy: { updatedAt: "desc" } }),
    db.customerPhoto.findMany({ where: { visible: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: 16, select: { id: true, image: true, caption: true } }),
    shopShelves(),
  ]);
  const shopsWithStock = shops.filter((x) => x.items.length);
  const showReviews = reviews.length > 0 || photos.length > 0 || !!s.googleReviewsUrl;
  const perks = rewards(s);

  const categories = [
    { types: ["BOUQUET", "FLOWERS"], href: "/shop?type=BOUQUET", label: "Bouquets", bg: "bg-blush-200", petal: "#e3aaa8", edge: "#9b4a4f", center: "#f1cd6b" },
    { types: ["CAKE"], href: "/shop?type=CAKE", label: "Cakes", bg: "bg-butter-200", petal: "#fbf3d9", edge: "#b8913a", center: "#e3aaa8" },
    { types: ["BOX", "BASKET"], href: "/shop?type=BOX", label: "Gift boxes", bg: "bg-lilac-200", petal: "#f1edf7", edge: "#7d6a9c", center: "#f1cd6b" },
    { types: ["COMBO"], href: "/shop?type=COMBO", label: "Combos", bg: "bg-sage-200", petal: "#fdfcf9", edge: "#4b7a5c", center: "#e3aaa8" },
  ].map((c) => {
    const rows = byType.filter((b) => c.types.includes(b.type));
    const prices = rows.map((r) => r._min.price).filter((p): p is number => p != null);
    return { ...c, from: prices.length ? Math.min(...prices) : null, count: rows.reduce((n, r) => n + r._count, 0) };
  }).filter((c) => c.count > 0);

  return (
    <>
      {/* Hero */}
      <section className="relative bg-blush-200">
        <div className="pointer-events-none absolute inset-3 border border-gold-500/45 md:inset-6" aria-hidden />
        <div className="pointer-events-none absolute inset-[18px] border border-gold-500/20 md:inset-[30px]" aria-hidden />
        <div className="container-x relative flex min-h-[78vh] flex-col items-center justify-center px-9 py-20 text-center md:min-h-[84vh] md:py-24">
          <Bloom className="h-11 w-11 md:h-12 md:w-12" petal="#fbefec" stroke="#8a3346" center="#c9a96e" />
          <div className="eyebrow mt-6 text-wine-800/70">Florist &amp; gifting · Lahore</div>
          <h1 className="mt-6 text-[54px] leading-[0.98] text-forest-900 sm:text-[76px] lg:text-[104px]">
            Flowers, wrapped<br /><em className="font-normal text-wine-700">with love.</em>
          </h1>
          <p className="mt-7 max-w-md text-[16px] leading-relaxed text-forest-900/70 md:text-[17px]">
            Bouquets, cakes and gift boxes, made to order and delivered across Lahore.
          </p>
          <div className="mt-10 flex w-full items-center justify-center gap-5">
            <span className="hidden h-px w-20 bg-gold-500/60 md:block" aria-hidden />
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link href="/shop" className="btn bg-wine-800 px-9 py-4 text-cream-50 hover:bg-wine-900">Shop the collection</Link>
              <Link href="/make-your-own" className="btn border border-wine-800/40 px-9 py-4 text-wine-800 hover:border-wine-800 hover:bg-wine-800/5">Custom orders</Link>
            </div>
            <span className="hidden h-px w-20 bg-gold-500/60 md:block" aria-hidden />
          </div>
          <div className="mt-14 hidden text-[11px] uppercase tracking-[0.24em] text-wine-800/55 sm:block">Estd 2025 · Delivery across Lahore · Made by hand</div>
        </div>
      </section>

      {/* Trending, right after the landing section */}
      {hot.length > 0 && (
        <section id="trending" className="scroll-mt-24 container-x pt-20 pb-4 md:pt-28">
          <Heading eyebrow="Trending" title="Loved right" italic="now" link={{ href: "/trending", label: "See all trending" }} />
          <ProductGrid products={hot} />
        </section>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container-x pt-20 pb-16 md:pt-28 md:pb-24">
          <Heading eyebrow="The collection" title="Shop by" italic="category" />
          <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {categories.map((c) => (
              <Link key={c.label} href={c.href} className={`group relative flex aspect-[4/5] flex-col lg:aspect-square items-center justify-center px-4 text-center ${c.bg}`}>
                <span className="pointer-events-none absolute inset-2.5 border border-white/70" aria-hidden />
                <Bloom className="h-14 w-14 transition duration-700 group-hover:rotate-[72deg] md:h-20 md:w-20" petal={c.petal} stroke={c.edge} center={c.center} />
                <span className="mt-5 font-display text-[26px] leading-none md:text-[34px]">{c.label}</span>
                {c.from != null && <span className="mt-2 text-[12px] uppercase tracking-[0.16em] text-forest-900/60">from {rs(c.from)}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Flower cart */}
      {stall.show && trending.length > 0 && (
        <section id="stall" className="scroll-mt-24 bg-cream-50 pt-20 pb-24 md:pt-24 md:pb-28">
          <div className="container-x">
            <FlowerCart products={trending} config={stall} season={resolveSeason(stall.theme)} />
          </div>
        </section>
      )}

      {/* Ready-made at the bakeries */}
      {shopsWithStock.length > 0 && (
        <section id="in-store" className="scroll-mt-24 border-t border-line bg-cream-50">
          <div className="container-x py-14 md:py-16">
            <div className="mb-7 flex flex-col items-center text-center">
              <div className="eyebrow mb-2 text-stone-500">Buy in person</div>
              <h2 className="text-[30px] md:text-[38px]">Ready-made at <em className="font-normal text-wine-700">{[...new Set(shopsWithStock.map((x) => x.name))].join(" & ")}</em></h2>
              <p className="mt-2 max-w-md text-[14px] text-forest-900/60">Walk in and pick one up today. What&rsquo;s on the shelf right now:</p>
            </div>
            <ShopStock shops={shopsWithStock} compact />
          </div>
        </section>
      )}

      {/* Custom orders */}
      <section className="bg-wine-800 text-cream-50">
        <div className="container-x flex flex-col items-center py-20 text-center md:py-28">
          <Bloom className="h-10 w-10" petal="#f3dcd8" stroke="#fbefec" center="#c9a96e" />
          <p className="mt-6 font-script text-[34px] leading-none text-blush-300 md:text-[40px]">your idea, our hands</p>
          <h2 className="mt-3 text-[36px] text-cream-50 md:text-[52px]">Something made just for you</h2>
          <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-cream-100/75">
            Tell us the occasion, colours and budget, or send items to include. We will design it, send you a quote and deliver it anywhere in Lahore.
          </p>
          <div className="mt-10 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <Link href="/make-your-own" className="btn bg-cream-50 px-9 py-4 text-wine-800 hover:bg-white">Start a custom order</Link>
            <a href={waLink(s.whatsapp, "Hi! I'd like to place a custom order.")} target="_blank" rel="noreferrer"
              className="btn border border-cream-50/35 px-9 py-4 text-cream-50 hover:bg-cream-50/10">Message on WhatsApp</a>
          </div>
        </div>
      </section>

      {/* Reviews */}
      {showReviews && (
        <section id="reviews" className="scroll-mt-24 container-x section-y">
          <Heading eyebrow="Reviews" title="Kind" italic="words" />
          <Reviews reviews={reviews} url={s.googleReviewsUrl} rating={s.googleRating} count={s.googleReviewCount}
            photos={photos} stamps={perks.stamps} reward={perks.reward} referral={perks.referral} />
        </section>
      )}

      {/* About */}
      <section id="about" className="scroll-mt-24 bg-cream-100">
        <div className="container-x mx-auto flex max-w-3xl flex-col items-center py-24 text-center md:py-32">
          <Sprig className="h-5 w-28 text-gold-500" />
          <p className="mt-8 font-display text-[26px] leading-snug md:text-[36px]">
            &ldquo;Every bouquet, cake and gift box we send is wrapped as if it were going to someone we love.&rdquo;
          </p>
          <div className="mt-7 font-script text-[46px] leading-none text-wine-700">Eeman Dar</div>
          <div className="mt-1 text-[12px] uppercase tracking-[0.18em] text-stone-500">Founder, The Bouquets</div>
          <a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noreferrer" className="mt-10 text-[12px] uppercase tracking-[0.16em] underline underline-offset-[6px] hover:text-wine-700">Follow along @{s.instagram}</a>
        </div>
      </section>
    </>
  );
}
