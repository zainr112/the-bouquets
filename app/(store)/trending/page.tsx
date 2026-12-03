import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";
import PageIntro from "@/components/store/PageIntro";
import { ProductGrid } from "@/components/store/ProductCard";
import Marquee from "@/components/store/Marquee";

export const metadata = { title: "Trending" };

export default async function Trending() {
  const products = await db.product.findMany({ where: { active: true, trending: true }, select: cardSelect, orderBy: { updatedAt: "desc" } });
  return (
    <>
      <PageIntro eyebrow="Trending now" title="What Lahore is" italic="gifting this week." text="Our most-loved pieces, the ones that keep coming up in the DMs." />
      <Marquee dark={false} items={["Most loved", "Back in stock", "Best sellers", "Fan favourites"]} />
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
        <ProductGrid products={products} />
      </section>
    </>
  );
}
