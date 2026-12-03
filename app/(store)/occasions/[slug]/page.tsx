import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";
import { ProductGrid } from "@/components/store/ProductCard";
import { Reveal, RiseText } from "@/components/store/Reveal";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const o = await db.occasion.findUnique({ where: { slug: (await params).slug } });
  return { title: o ? `${o.name} gifts` : "Occasion" };
}

export default async function OccasionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [o, all] = await Promise.all([
    db.occasion.findUnique({ where: { slug }, include: { products: { where: { active: true }, select: cardSelect, orderBy: [{ trending: "desc" }, { createdAt: "desc" }] } } }),
    db.occasion.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } }),
  ]);
  if (!o) notFound();
  return (
    <>
      <section className="relative overflow-hidden" style={{ backgroundColor: o.accent }}>
        <div className="absolute -right-32 -top-32 h-[520px] w-[520px] rounded-full bg-white/25 animate-floaty" />
        <div className="relative mx-auto max-w-7xl px-5 pt-16 pb-14 md:px-8 md:pt-24 md:pb-20">
          <Reveal><div className="eyebrow mb-5 text-forest-900/60">Occasion</div></Reveal>
          <h1 className="text-[clamp(3.4rem,9vw,7.5rem)] leading-[0.9]"><RiseText text={o.name} /></h1>
          <Reveal delay={0.2}><p className="mt-5 max-w-lg font-display text-2xl italic text-forest-900/75 md:text-3xl">{o.tagline}</p></Reveal>
        </div>
      </section>
      <div className="border-b border-forest-900/10">
        <div className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-5 py-4 text-sm [scrollbar-width:none] md:px-8">
          {all.map((x) => (
            <Link key={x.slug} href={`/occasions/${x.slug}`} className={`whitespace-nowrap ${x.slug === slug ? "font-medium text-forest-900 underline underline-offset-8" : "text-forest-900/55 hover:text-forest-900"}`}>{x.name}</Link>
          ))}
        </div>
      </div>
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
        <ProductGrid products={o.products} />
        <Reveal>
          <div className="mt-24 flex flex-col items-start justify-between gap-6 rounded-[28px] bg-forest-900 p-10 text-cream-100 md:flex-row md:items-center md:p-14">
            <div>
              <div className="font-display text-4xl md:text-5xl">Have something specific in mind?</div>
              <p className="mt-2 text-cream-100/65">We&rsquo;ll build a {o.name.toLowerCase()} gift around your idea and budget.</p>
            </div>
            <Link href="/make-your-own" className="btn-light shrink-0 px-7 py-4">Make your own <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
