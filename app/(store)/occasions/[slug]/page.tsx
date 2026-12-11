import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";
import { ProductGrid } from "@/components/store/ProductCard";

/** Occasions that were renamed, so old links and Google results still land on the right page. */
const RENAMED: Record<string, string> = { "nikkah-weddings": "weddings" };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const o = await db.occasion.findUnique({ where: { slug: (await params).slug } });
  if (!o) return { title: "Occasion" };
  const description = `${o.name} gifts in Lahore: flower bouquets, cakes, gift baskets and boxes${o.tagline ? `. ${o.tagline}` : ""}. Delivered anywhere in Lahore.`;
  return { title: `${o.name} gifts & flowers in Lahore`, description, alternates: { canonical: `/occasions/${o.slug}` }, openGraph: { title: `${o.name} gifts in Lahore | The Bouquets`, description, url: `/occasions/${o.slug}` } };
}

export default async function OccasionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [o, all] = await Promise.all([
    db.occasion.findUnique({ where: { slug }, include: { products: { where: { active: true }, select: cardSelect, orderBy: [{ trending: "desc" }, { createdAt: "desc" }] } } }),
    db.occasion.findMany({ orderBy: { name: "asc" }, select: { name: true, slug: true } }),
  ]);
  if (!o) {
    // Only send an old address on once the new one exists, so nothing breaks before the occasion is renamed.
    const moved = RENAMED[slug];
    if (moved && all.some((x) => x.slug === moved)) permanentRedirect(`/occasions/${moved}`);
    notFound();
  }
  return (
    <>
      <section className="border-b border-line">
        <div className="container-x pt-12 pb-10 text-center md:pt-20 md:pb-14">
          <div className="eyebrow mb-4 text-stone-500">Occasions</div>
          <h1 className="text-[40px] md:text-[60px]">{o.name}</h1>
          {o.tagline && <p className="mx-auto mt-4 max-w-lg text-[16px] text-forest-900/65">{o.tagline}</p>}
        </div>
        <div className="container-x flex gap-7 overflow-x-auto pb-4 text-[12px] uppercase tracking-[0.12em] [scrollbar-width:none] md:justify-center">
          {all.map((x) => (
            <Link key={x.slug} href={`/occasions/${x.slug}`} className={`whitespace-nowrap border-b py-1 ${x.slug === slug ? "border-forest-900 text-forest-900" : "border-transparent text-forest-900/55 hover:text-forest-900"}`}>{x.name}</Link>
          ))}
        </div>
      </section>
      <section className="container-x section-y">
        <ProductGrid products={o.products} />
        <div className="mt-20 flex flex-col items-start justify-between gap-6 border-t border-line pt-10 md:flex-row md:items-center">
          <div>
            <div className="font-display text-[28px] md:text-[34px]">Looking for something specific?</div>
            <p className="mt-1 text-[15px] text-forest-900/65">We can design a {o.name.toLowerCase()} gift around your idea and budget.</p>
          </div>
          <Link href="/make-your-own" className="btn-primary shrink-0 px-8 py-4">Request a custom order</Link>
        </div>
      </section>
    </>
  );
}
