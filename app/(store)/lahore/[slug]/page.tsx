import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";
import { COLLECTIONS, collectionBySlug } from "@/lib/collections";
import { SITE_URL, jsonLd } from "@/lib/site";
import PageIntro from "@/components/store/PageIntro";
import { ProductGrid } from "@/components/store/ProductCard";

export const dynamicParams = false;

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const c = collectionBySlug((await params).slug);
  if (!c) return {};
  return {
    title: c.metaTitle,
    description: c.description,
    alternates: { canonical: `/lahore/${c.slug}` },
    openGraph: { title: `${c.metaTitle} | The Bouquets`, description: c.description, url: `/lahore/${c.slug}` },
  };
}

/** A search landing page, e.g. /lahore/gift-baskets for "gift baskets Lahore". */
export default async function LahoreCollection({ params }: { params: Promise<{ slug: string }> }) {
  const c = collectionBySlug((await params).slug);
  if (!c) notFound();

  const order = [{ trending: "desc" as const }, { updatedAt: "desc" as const }];
  const byType = { active: true, ...(c.types ? { type: { in: c.types } } : {}) };
  let products = c.match
    ? await db.product.findMany({ where: { active: true, OR: c.match.map((m) => ({ name: { contains: m } })) }, select: cardSelect, orderBy: order, take: 24 })
    : [];
  if (!products.length) products = await db.product.findMany({ where: byType, select: cardSelect, orderBy: order, take: 24 });
  // Nothing of this kind listed right now: show the rest of the shop rather than an empty page.
  if (!products.length) products = await db.product.findMany({ where: { active: true }, select: cardSelect, orderBy: order, take: 24 });

  const url = `${SITE_URL}/lahore/${c.slug}`;
  const heading = `${c.title} ${c.italic}`;
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: heading, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: c.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: heading,
      itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/product/${p.slug}`, name: p.name })),
    },
  ];
  const others = COLLECTIONS.filter((o) => o.slug !== c.slug);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />
      <PageIntro eyebrow="The Bouquets · Lahore" title={c.title} italic={c.italic} text={c.intro} />

      <section className="container-x section-y">
        <ProductGrid products={products} />
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="font-display text-[26px] md:text-[32px]">Looking for something different?</p>
          <p className="max-w-md text-[15px] text-forest-900/65">Tell us the occasion, colours and budget and we will make it for you.</p>
          <Link href="/make-your-own" className="btn-primary mt-3 px-9 py-4">Start a custom order</Link>
        </div>
      </section>

      <section className="border-t border-line bg-cream-50">
        <div className="container-x section-y grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <div>
            <h2 className="text-[30px] md:text-[38px]">Questions</h2>
            <div className="mt-8 border-t border-line">
              {c.faqs.map(([q, a]) => (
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
          <div>
            <h2 className="text-[30px] md:text-[38px]">Also in Lahore</h2>
            <ul className="mt-8 flex flex-wrap gap-2">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/lahore/${o.slug}`} className="inline-block rounded-full border border-forest-900/20 bg-white px-4 py-2 text-[14px] hover:border-forest-900/50">
                    {o.title} {o.italic}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[14px] text-forest-900/60">
              Delivery anywhere in Lahore. Read our <Link href="/policies" className="underline underline-offset-4">delivery, payment and refund policies</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
