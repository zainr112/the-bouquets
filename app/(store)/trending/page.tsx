import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";
import PageIntro from "@/components/store/PageIntro";
import { ProductGrid } from "@/components/store/ProductCard";

export const metadata = {
  title: "Trending bouquets & gifts in Lahore",
  description: "Our most loved bouquets, cakes and gift boxes, delivered anywhere in Lahore.",
  alternates: { canonical: "/trending" },
};

export default async function Trending() {
  const products = await db.product.findMany({ where: { active: true, trending: true }, select: cardSelect, orderBy: { updatedAt: "desc" } });
  return (
    <>
      <PageIntro eyebrow="Trending" title="Trending now" text="The bouquets, cakes and gifts everyone is ordering right now." />
      <section className="container-x section-y">
        <ProductGrid products={products} />
      </section>
    </>
  );
}
