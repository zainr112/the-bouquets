import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { cardSelect } from "@/lib/queries";
import { waLink } from "@/lib/format";
import Hero from "@/components/store/Hero";
import Stall from "@/components/store/Stall";
import OccasionTags from "@/components/store/OccasionTags";
import CustomSteps from "@/components/store/CustomSteps";
import PolaroidFan from "@/components/store/PolaroidFan";
import Reviews from "@/components/store/Reviews";
import { Reveal, RiseText } from "@/components/store/Reveal";
import ProductArt from "@/components/store/ProductArt";
import { HandArrow, Heart, ScallopEdge, Scribble, Sparkle } from "@/components/store/Doodles";
import { InstagramIcon, WhatsAppIcon } from "@/components/store/icons";

/** Small handwritten note used above section headings. */
function Note({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <Reveal y={10}>
      <div className={`mb-3 w-fit -rotate-2 font-hand text-2xl leading-none text-blush-500 md:text-[28px] ${className}`}>{children}</div>
    </Reveal>
  );
}

export default async function Home() {
  const [occasions, trending, stores, s, reviews] = await Promise.all([
    db.occasion.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, slug: true, accent: true } }),
    db.product.findMany({ where: { active: true, trending: true }, select: cardSelect, take: 4, orderBy: { updatedAt: "desc" } }),
    db.bakeryAccount.findMany({ where: { active: true, showOnSite: true }, orderBy: { branch: "asc" } }),
    getSettings(),
    db.review.findMany({ where: { visible: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], select: { id: true, name: true, rating: true, text: true, when: true } }),
  ]);

  const kinds = [
    { type: "BOUQUET", label: "Bouquets", line: "Hand-tied, wrapped, ribboned.", note: "bestseller!" },
    { type: "CAKE", label: "Cakes", line: "Baked to order, flower-topped.", note: "yum" },
    { type: "BASKET", label: "Gift baskets", line: "Curated, layered, overflowing.", note: "so much inside" },
    { type: "BOX", label: "Keepsake boxes", line: "Lift the lid. Watch them smile.", note: "the big reveal" },
  ];

  return (
    <>
      <Hero />

      {/* Occasions — hanging gift tags */}
      <section className="relative mx-auto max-w-7xl px-5 pt-10 pb-24 md:px-8 md:pb-32">
        <div className="mb-12 flex flex-col items-center text-center">
          <Note>what are we celebrating?</Note>
          <h2 className="max-w-2xl text-5xl leading-[0.95] md:text-6xl">
            <RiseText text="A little something" /><br /><RiseText text="for every moment." className="italic text-forest-600" delay={0.2} />
          </h2>
          <Reveal delay={0.2}><p className="mt-5 max-w-md text-forest-900/65">First birthdays, fortieth anniversaries, nikkahs, and &lsquo;just because it&rsquo;s Tuesday&rsquo;.</p></Reveal>
        </div>
        <OccasionTags occasions={occasions} />
      </section>
      <ScallopEdge color="var(--color-cream-100)" />

      {/* The stall — trending pieces on display */}
      <section className="overflow-hidden bg-cream-50 pt-24 pb-24 md:pt-32 md:pb-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mb-12 flex flex-col items-center text-center">
            <Note>psst… everyone&rsquo;s buying these</Note>
            <h2 className="text-5xl leading-[0.95] md:text-6xl"><RiseText text="Step up to" /> <RiseText text="the stall." className="italic text-forest-600" delay={0.15} /></h2>
            <Reveal delay={0.25}><p className="mx-auto mt-5 max-w-md text-forest-900/60">This week&rsquo;s favourites, fresh on the shelf and ready to go.</p></Reveal>
          </div>
          <Stall products={trending} whatsapp={s.whatsapp} />
        </div>
      </section>
      <ScallopEdge color="var(--color-cream-50)" />

      {/* Make your own */}
      <section className="relative overflow-hidden bg-forest-900 text-cream-100">
        <Sparkle className="absolute left-[6%] top-24 h-6 w-6 text-blush-300/70" />
        <Sparkle className="absolute right-[8%] bottom-24 h-5 w-5 text-gold-400/80" delay={1} />
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 pt-28 pb-24 md:px-8 md:pt-36 md:pb-32 lg:grid-cols-2">
          <div>
            <Note className="text-blush-300">we love a challenge</Note>
            <h2 className="text-5xl leading-[0.95] md:text-7xl">
              <RiseText text="Bring us anything." /><br />
              <span className="relative inline-block">
                <RiseText text="We'll make it bloom." className="italic text-blush-300" delay={0.2} />
                <Scribble className="absolute -bottom-2 left-0 h-4 w-[92%] text-gold-400/80" delay={0.9} />
              </span>
            </h2>
            <Reveal delay={0.3}>
              <p className="mt-9 max-w-md text-lg leading-relaxed text-cream-100/70">
                Chocolates, perfume, a teddy, cash for Eidi, their favourite snacks — hand it over and we&rsquo;ll build a bouquet, basket or box around it.
              </p>
            </Reveal>
            <Reveal delay={0.4}>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <Link href="/make-your-own" className="btn-light group px-7 py-4">Start your custom order <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
                <a href={waLink(s.whatsapp, "Hi! I'd like to make a custom order.")} target="_blank" rel="noreferrer"
                  className="btn border border-cream-100/25 px-7 py-4 text-cream-100 hover:bg-cream-100/10"><WhatsAppIcon className="h-4 w-4" /> WhatsApp us</a>
              </div>
            </Reveal>
          </div>
          <CustomSteps />
        </div>
      </section>
      <ScallopEdge color="var(--color-forest-900)" />

      {/* What we make */}
      <section className="mx-auto max-w-7xl px-5 pt-28 pb-24 md:px-8 md:pt-36 md:pb-32">
        <div className="mb-14 flex flex-col items-center text-center">
          <Note>made fresh, made by hand</Note>
          <h2 className="text-5xl md:text-6xl"><RiseText text="What we make" /></h2>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {kinds.map((k, i) => (
            <Reveal key={k.type} delay={i * 0.1}>
              <Link href={`/shop?type=${k.type}`} className="group block">
                <div className="relative">
                  <div className="aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[22px] border-[6px] border-cream-50 shadow-[0_18px_40px_-22px_rgba(18,40,29,0.5)] transition duration-700 group-hover:-translate-y-2 group-hover:-rotate-2">
                    <div className="h-full w-full transition duration-[1.2s] group-hover:scale-110">
                      <ProductArt type={k.type} seed={k.label + "x"} className="h-full w-full" />
                    </div>
                  </div>
                  <span className={`absolute -bottom-4 ${i % 2 ? "-left-1 -rotate-6" : "-right-1 rotate-6"} rounded-full bg-cream-50 px-3 py-1 font-hand text-lg text-blush-500 shadow-md transition duration-500 group-hover:scale-110 md:text-xl`}>
                    {k.note}
                  </span>
                </div>
                <div className="mt-7 text-center">
                  <div className="font-display text-3xl">{k.label}</div>
                  <div className="mt-1 text-sm text-forest-900/55">{k.line}</div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Reviews — only shown once reviews are added in the portal */}
      {reviews.length > 0 && (
        <>
          <div aria-hidden className="scallop rotate-180 bg-blush-200" />
          <section id="reviews" className="relative scroll-mt-24 overflow-hidden bg-blush-200 pt-20 pb-20 md:pt-28 md:pb-24">
            <div className="absolute inset-0 opacity-50" style={{ backgroundImage: "radial-gradient(var(--color-blush-300) 1.5px, transparent 1.5px)", backgroundSize: "24px 24px" }} />
            <div className="relative mx-auto max-w-6xl px-5 md:px-8">
              <div className="mb-10 flex flex-col items-center text-center">
                <Note>kind words from lovely people</Note>
                <h2 className="text-5xl leading-[0.95] md:text-6xl"><RiseText text="Love notes" /> <RiseText text="from Lahore." className="italic text-forest-600" delay={0.15} /></h2>
              </div>
              <Reviews reviews={reviews} url={s.googleReviewsUrl} rating={s.googleRating} count={s.googleReviewCount} />
            </div>
          </section>
          <ScallopEdge color="var(--color-blush-200)" />
        </>
      )}

      {/* Stores */}
      {stores.length > 0 && (
        <>
          {reviews.length === 0 && <div aria-hidden className="scallop rotate-180 bg-sage-100" />}
          <section id="stores" className={`scroll-mt-24 bg-sage-100 pb-24 md:pb-28 ${reviews.length ? "pt-28 md:pt-36" : "pt-24 md:pt-28"}`}>
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:px-8 lg:grid-cols-[1fr_1.3fr]">
              <div>
                <Note>come say hi</Note>
                <h2 className="text-5xl leading-[0.95] md:text-6xl"><RiseText text="Pick one up" /><br /><RiseText text="on your way." className="italic text-forest-600" delay={0.15} /></h2>
                <Reveal delay={0.25}><p className="mt-6 max-w-sm text-forest-900/65">Some of our ready-made bouquets and gifts live at these bakeries across Lahore.</p></Reveal>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {stores.map((b, i) => (
                  <Reveal key={b.id} delay={i * 0.08}>
                    <div className={`group flex h-full gap-4 rounded-[20px] bg-cream-50 p-6 shadow-[0_10px_30px_-20px_rgba(18,40,29,0.5)] transition duration-500 hover:-translate-y-1 hover:rotate-0 ${i % 2 ? "rotate-1" : "-rotate-1"}`}>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blush-200 text-forest-800 transition group-hover:-translate-y-1">
                        <MapPin className="h-5 w-5" strokeWidth={1.6} />
                      </span>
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
          <ScallopEdge color="var(--color-sage-100)" />
        </>
      )}

      {/* Instagram */}
      <section className="relative mx-auto max-w-5xl overflow-hidden px-5 pt-28 pb-28 text-center md:pt-36 md:pb-36">
        <Note className="mx-auto">tag us, we&rsquo;ll repost!</Note>
        <h2 className="text-4xl md:text-6xl">Follow along <span className="italic text-forest-600">@{s.instagram}</span></h2>
        <Reveal delay={0.1}><p className="mx-auto mt-5 max-w-md text-forest-900/60">New arrangements, behind-the-scenes, and the occasional giveaway.</p></Reveal>
        <div className="mt-10"><PolaroidFan /></div>
        <div className="relative mx-auto mt-6 w-fit">
          <HandArrow className="absolute -left-20 -top-8 hidden h-12 w-16 -scale-x-100 rotate-[200deg] text-blush-500 md:block" delay={0.5} />
          <a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noreferrer" className="btn-primary group px-7 py-4">
            <InstagramIcon className="h-4 w-4" /> Open Instagram <Heart className="h-3.5 w-3.5 text-blush-300 transition group-hover:scale-125" />
          </a>
        </div>
      </section>
      <div aria-hidden className="scallop rotate-180 bg-forest-900" />
    </>
  );
}
