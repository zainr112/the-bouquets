import { CheckCircle2 } from "lucide-react";
import { db } from "@/lib/db";
import { getStall } from "@/lib/stall";
import { PageHead } from "@/components/admin/ui";
import StallForm from "./StallForm";

export default async function StallAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const [sp, config, products, trending] = await Promise.all([
    searchParams,
    getStall(),
    db.product.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, price: true, trending: true } }),
    db.product.findMany({ where: { active: true, trending: true }, orderBy: { updatedAt: "desc" }, take: 4, select: { id: true } }),
  ]);
  return (
    <>
      <PageHead title="Flower cart" sub="The bestsellers cart on your home page: the four products on it, the sign, the specials board and the wording." />
      {sp.saved && (
        <div className="mb-6 flex max-w-5xl items-center gap-3 rounded-2xl bg-sage-100 px-5 py-4 text-sm text-forest-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" /> Flower cart saved. It&rsquo;s live on the home page.
        </div>
      )}
      <StallForm config={config} products={products} autoShelf={trending.map((t) => t.id)} />
    </>
  );
}
