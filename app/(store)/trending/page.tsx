import { db } from "@/lib/db";
import { cardSelect } from "@/lib/queries";
import PageIntro from "@/components/store/PageIntro";
import { ProductGrid } from "@/components/store/ProductCard";

export const metadata = {
  title: "Bestselling bouquets & gifts in Lahore",
  description: "Our most loved bouquets, cakes and gift boxes, delivered anywhere in Lahore.",
  alternates: { canonical: "/trending" },
};

export default async function Trending() {
  const products = await db.product.findMany({ where: { active: true, trending: true }, select: cardSelect, orderBy: { updatedAt: "desc" } });
  return (
    <>
      <PageIntro eyebrow="Bestsellers" title="Most ordered this week" text="The pieces our customers come back for." />
      <section className="container-x section-y">
        <ProductGrid products={products} />
      </section>
    </>
  );
}
