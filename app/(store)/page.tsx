import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { cardSelect } from "@/lib/queries";
import { waLink } from "@/lib/format";
import Hero from "@/components/store/Hero";
import Marquee from "@/components/store/Marquee";
import { ProductGrid } from "@/components/store/ProductCard";
import { Reveal, RiseText } from "@/components/store/Reveal";
import ProductArt from "@/components/store/ProductArt";
import { InstagramIcon, Sprig, WhatsAppIcon } from "@/components/store/icons";

export default async function Home() {
  const [occasions, trending, stores, s] = await Promise.all([
    db.occasion.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: { where: { active: true } } } } } }),
    db.product.findMany({ where: { active: true, trending: true }, select: cardSelect, take: 4, orderBy: { updatedAt: "desc" } }),
    db.bakeryAccount.findMany({ where: { active: true, showOnSite: true }, orderBy: { branch: "asc" } }),
    getSettings(),
  ]);

  const kinds = [
    { type: "BOUQUET", label: "Bouquets", line: "Hand-tied, wrapped, ribboned." },
    { type: "CAKE", label: "Cakes", line: "Baked to order, flower-topped." },
    { type: "BASKET", label: "Gift baskets", line: "Curated, layered, overflowing." },
    { type: "BOX", label: "Keepsake boxes", line: "Lift the lid. Watch them smile." },
  ];

  return (
    <>
      <Hero />
      <Marquee items={occasions.map((o) => o.name)} />

      {/* Occasions */}
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Reveal><div className="eyebrow mb-4 text-forest-700">Shop by occasion</div></Reveal>
            <h2 className="max-w-xl text-5xl leading-[0.95] md:text-6xl">
              <RiseText text="Something for every" /> <RiseText text="kind of moment." className="italic text-forest-600" delay={0.2} />
            </h2>
          </div>
          <Reveal delay={0.2}>
            <p className="max-w-sm text-forest-900/65">From first birthdays to fortieth anniversaries, nikkahs to &lsquo;just because&rsquo; Tuesdays.</p>
          </Reveal>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {occasions.map((o, i) => (
            <Reveal key={o.id} delay={(i % 3) * 0.08}>
              <Link href={`/occasions/${o.slug}`}
                className="group relative flex h-44 flex-col justify-between overflow-hidden rounded-[22px] p-5 transition-all duration-700 hover:-translate-y-1 md:h-56 md:p-7"
                style={{ backgroundColor: o.accent }}>
                <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-white/25 transition-transform duration-1000 group-hover:scale-[2.2]" />
                <div className="relative flex items-start justify-between">
                  <span className="eyebrow text-forest-900/55">{String(i + 1).padStart(2, "0")}</span>
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-forest-900 text-cream-100 transition duration-500 group-hover:rotate-45">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
                <div className="relative">
                  <div className="font-display text-3xl leading-none md:text-[42px]">{o.name}</div>
                  <div className="mt-2 hidden text-sm text-forest-900/65 md:block">{o.tagline}</div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Trending */}
      <section className="bg-cream-50 py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mb-14 flex items-end justify-between gap-6">
            <div>
              <Reveal><div className="eyebrow mb-4 text-forest-700">Trending in Lahore</div></Reveal>
              <h2 className="text-5xl leading-[0.95] md:text-6xl"><RiseText text="Everyone’s favourites," /><br /><RiseText text="right now." className="italic text-forest-600" delay={0.15} /></h2>
            </div>
            <Link href="/trending" className="btn-ghost hidden shrink-0 md:inline-flex">See all trending <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <ProductGrid products={trending} />
          <Link href="/trending" className="btn-ghost mt-10 w-full md:hidden">See all trending</Link>
        </div>
      </section>

      {/* Make your own */}
      <section className="relative overflow-hidden bg-forest-900 text-cream-100">
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-2">
          <div>
            <Reveal><div className="eyebrow mb-5 text-blush-300">Make your own</div></Reveal>
            <h2 className="text-5xl leading-[0.95] md:text-7xl">
              <RiseText text="Bring us anything." /><br />
              <RiseText text="We'll make it bloom." className="italic text-blush-300" delay={0.2} />
            </h2>
            <Reveal delay={0.3}>
              <p className="mt-8 max-w-md text-lg leading-relaxed text-cream-100/70">
                Chocolates, perfume, a teddy, cash for Eidi, their favourite snacks — hand it over and we&rsquo;ll build a bouquet, basket or box around it.
              </p>
            </Reveal>
            <Reveal delay={0.4}>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/make-your-own" className="btn-light group px-7 py-4">Start your custom order <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
                <a href={waLink(s.whatsapp, "Hi! I'd like to make a custom order.")} target="_blank" rel="noreferrer"
                  className="btn border border-cream-100/25 px-7 py-4 text-cream-100 hover:bg-cream-100/10"><WhatsAppIcon className="h-4 w-4" /> WhatsApp us</a>
              </div>
            </Reveal>
          </div>
          <ol className="space-y-px">
            {[
              ["Tell us the idea", "Occasion, budget, colours, what you want inside. Photos of inspiration help."],
              ["We plan it on WhatsApp", "We'll suggest flowers & wrapping, share a quote and confirm the date."],
              ["Delivered across Lahore", "Hand-delivered, fresh, with your note written on a card."],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={0.15 * i}>
                <li className="group flex gap-6 border-t border-cream-100/15 py-8">
                  <span className="font-display text-5xl italic text-blush-300/80 transition group-hover:text-blush-300">0{i + 1}</span>
                  <div>
                    <div className="font-display text-3xl">{t}</div>
                    <p className="mt-2 text-cream-100/60">{d}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* What we make */}
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <div className="mb-14 text-center">
          <Reveal><Sprig className="mx-auto mb-5 h-6 w-20 text-forest-600" /></Reveal>
          <h2 className="text-5xl md:text-6xl"><RiseText text="What we make" /></h2>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {kinds.map((k, i) => (
            <Reveal key={k.type} delay={i * 0.1}>
              <Link href={`/shop?type=${k.type}`} className="group block">
                <div className="aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[22px]">
                  <div className="h-full w-full transition duration-[1.2s] group-hover:scale-105">
                    <ProductArt type={k.type} seed={k.label + "x"} className="h-full w-full" />
                  </div>
                </div>
                <div className="mt-5 text-center">
                  <div className="font-display text-3xl">{k.label}</div>
                  <div className="mt-1 text-sm text-forest-900/55">{k.line}</div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Stores */}
      {stores.length > 0 && (
        <section id="stores" className="scroll-mt-24 bg-sage-100 py-24 md:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <Reveal><div className="eyebrow mb-4 text-forest-700">Find us in store</div></Reveal>
              <h2 className="text-5xl leading-[0.95] md:text-6xl"><RiseText text="Pick one up" /><br /><RiseText text="on your way." className="italic text-forest-600" delay={0.15} /></h2>
              <Reveal delay={0.25}><p className="mt-6 max-w-sm text-forest-900/65">A selection of our ready-made bouquets and gifts is available at these bakeries across Lahore.</p></Reveal>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {stores.map((b, i) => (
                <Reveal key={b.id} delay={i * 0.08}>
                  <div className="flex h-full gap-4 rounded-[20px] bg-cream-50 p-6">
                    <MapPin className="mt-1 h-5 w-5 shrink-0 text-forest-600" strokeWidth={1.5} />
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

      {/* Instagram */}
      <section className="mx-auto max-w-4xl px-5 py-24 text-center md:py-32">
        <Reveal>
          <InstagramIcon className="mx-auto mb-6 h-8 w-8 text-forest-600" />
          <h2 className="text-4xl md:text-6xl">Follow along <span className="italic text-forest-600">@{s.instagram}</span></h2>
          <p className="mx-auto mt-5 max-w-md text-forest-900/60">New arrangements, behind-the-scenes and the occasional giveaway.</p>
          <a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noreferrer" className="btn-primary mt-8 px-7 py-4">Open Instagram</a>
        </Reveal>
      </section>
    </>
  );
}
