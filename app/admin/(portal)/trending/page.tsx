import Link from "next/link";
import { db } from "@/lib/db";
import { PageHead, Empty } from "@/components/admin/ui";
import ProductImage from "@/components/store/ProductImage";
import { setTrendingPosition, toggleProduct } from "../../actions";
import TrendingPosition from "@/components/admin/TrendingPosition";
import { trendingOrder, sortByOrder } from "@/lib/trending";

/** The order trending products show in on the home page and the Trending page. */
export default async function TrendingOrder() {
  const [rows, order] = await Promise.all([
    db.product.findMany({ where: { trending: true }, select: { id: true, name: true, image: true, type: true, active: true }, orderBy: { updatedAt: "desc" } }),
    trendingOrder(),
  ]);
  const hot = sortByOrder(rows, order);
  return (
    <>
      <PageHead title="Trending order" sub="Type a number to put a product at that place: 1 shows first. The others move along. Mark products as trending on the Products page." />
      <div className="card p-5">
        {hot.length === 0 ? <Empty>No trending products yet. Turn on Trending for a product on the <Link href="/admin/products" className="underline">Products</Link> page.</Empty> : (
          <ol className="divide-y divide-line">
            {hot.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3 py-2.5">
                <TrendingPosition action={setTrendingPosition.bind(null, p.id)} pos={i + 1} max={hot.length} name={p.name} />
                <div className="h-14 w-11 shrink-0 overflow-hidden rounded-md"><ProductImage image={p.image} type={p.type} name={p.name} /></div>
                <Link href={`/admin/products/${p.id}`} className="min-w-0 flex-1 truncate text-sm hover:underline">{p.name}{!p.active && <span className="text-forest-900/45"> · hidden</span>}</Link>
                <form action={toggleProduct.bind(null, p.id, "trending")}><button className="ml-1 rounded-full px-3 py-1.5 text-xs text-forest-900/60 hover:bg-cream-100" title="Take off trending">Remove</button></form>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}
