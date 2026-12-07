import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { rs, PRODUCT_TYPES } from "@/lib/format";
import { PageHead, Empty, TabLink } from "@/components/admin/ui";
import ProductImage from "@/components/store/ProductImage";
import { toggleProduct, moveTrending } from "../../actions";
import { trendingOrder, sortByOrder } from "@/lib/trending";

function Toggle({ id, field, on, label }: { id: string; field: "trending" | "active" | "inStock"; on: boolean; label: string }) {
  return (
    <form action={toggleProduct.bind(null, id, field)}>
      <button title={label} className={`relative h-6 w-10 rounded-full transition ${on ? "bg-forest-700" : "bg-forest-900/15"}`}>
        <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${on ? "left-5" : "left-1"}`} />
      </button>
    </form>
  );
}

export default async function Products({ searchParams }: { searchParams: Promise<{ type?: string; q?: string }> }) {
  const sp = await searchParams;
  const where: Prisma.ProductWhereInput = {};
  if (sp.type) where.type = sp.type;
  if (sp.q) where.name = { contains: sp.q };
  const [products, hotRows, order] = await Promise.all([
    db.product.findMany({ where, orderBy: { createdAt: "desc" }, include: { occasions: { select: { name: true } } } }),
    db.product.findMany({ where: { trending: true }, select: { id: true, name: true, image: true, type: true, active: true }, orderBy: { updatedAt: "desc" } }),
    trendingOrder(),
  ]);
  const hot = sortByOrder(hotRows, order);
  const arrow = "grid h-8 w-8 place-items-center rounded-full border border-forest-900/15 text-[13px] hover:border-forest-900/40 disabled:opacity-25 disabled:hover:border-forest-900/15";
  return (
    <>
      <PageHead title="Products" sub={`${products.length} products`}>
        <Link href="/admin/products/new" className="btn-primary">+ New product</Link>
      </PageHead>
      {hot.length > 0 && !sp.type && !sp.q && (
        <details className="card mb-6 p-5" open>
          <summary className="cursor-pointer select-none font-medium">Trending order <span className="text-sm font-normal text-forest-900/50">· the order they show on the home page and Trending page</span></summary>
          <ol className="mt-4 divide-y divide-line">
            {hot.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3 py-2">
                <span className="w-6 text-right text-sm tabular-nums text-forest-900/45">{i + 1}</span>
                <div className="h-11 w-9 shrink-0 overflow-hidden rounded-md"><ProductImage image={p.image} type={p.type} name={p.name} /></div>
                <span className="min-w-0 flex-1 truncate text-sm">{p.name}{!p.active && <span className="text-forest-900/45"> · hidden</span>}</span>
                <form action={moveTrending.bind(null, p.id, "top")}><button className={arrow} disabled={i === 0} title="Move to the top" aria-label={`Move ${p.name} to the top`}>⤒</button></form>
                <form action={moveTrending.bind(null, p.id, "up")}><button className={arrow} disabled={i === 0} title="Move up" aria-label={`Move ${p.name} up`}>↑</button></form>
                <form action={moveTrending.bind(null, p.id, "down")}><button className={arrow} disabled={i === hot.length - 1} title="Move down" aria-label={`Move ${p.name} down`}>↓</button></form>
              </li>
            ))}
          </ol>
        </details>
      )}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <TabLink href="/admin/products" active={!sp.type}>All</TabLink>
        {Object.entries(PRODUCT_TYPES).map(([k, v]) => <TabLink key={k} href={`/admin/products?type=${k}`} active={sp.type === k}>{v}</TabLink>)}
        <form className="ml-auto"><input name="q" defaultValue={sp.q} placeholder="Search…" className="field w-56 py-2" /></form>
      </div>
      <div className="card overflow-x-auto">
        {products.length === 0 ? <Empty>No products found.</Empty> : (
          <table className="w-full min-w-[760px]">
            <thead><tr><th className="th">Product</th><th className="th">Price</th><th className="th">Occasions</th><th className="th">Trending</th><th className="th">In stock</th><th className="th">Live</th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-cream-50">
                  <td className="td">
                    <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                      <div className="h-14 w-11 shrink-0 overflow-hidden rounded-lg"><ProductImage image={p.image} type={p.type} name={p.name} /></div>
                      <div><div className="font-medium">{p.name}</div><div className="text-xs text-forest-900/50">{PRODUCT_TYPES[p.type]}{!p.image && " · no photo yet"}</div></div>
                    </Link>
                  </td>
                  <td className="td">{rs(p.price)}</td>
                  <td className="td max-w-[200px] text-xs text-forest-900/60">{p.occasions.map((o) => o.name).join(", ") || "None"}</td>
                  <td className="td"><Toggle id={p.id} field="trending" on={p.trending} label="Trending" /></td>
                  <td className="td"><Toggle id={p.id} field="inStock" on={p.inStock} label="In stock" /></td>
                  <td className="td"><Toggle id={p.id} field="active" on={p.active} label="Visible on store" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
