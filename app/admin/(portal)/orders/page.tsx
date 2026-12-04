import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { rs, date, ORDER_STATUS } from "@/lib/format";
import { PageHead, Badge, Empty, TabLink } from "@/components/admin/ui";

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const sp = await searchParams;
  const where: Prisma.OrderWhereInput = {};
  if (sp.status) where.status = sp.status;
  if (sp.q) where.OR = [{ code: { contains: sp.q } }, { customerName: { contains: sp.q } }, { phone: { contains: sp.q } }];
  const [orders, counts] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, include: { items: true }, take: 200 }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const c = Object.fromEntries(counts.map((x) => [x.status, x._count]));
  return (
    <>
      <PageHead title="Orders" sub="Website orders, plus any you log from Instagram or WhatsApp.">
        <Link href="/admin/orders/new" className="btn-primary">+ Log an order</Link>
      </PageHead>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <TabLink href="/admin/orders" active={!sp.status}>All</TabLink>
        {Object.entries(ORDER_STATUS).map(([k, v]) => (
          <TabLink key={k} href={`/admin/orders?status=${k}`} active={sp.status === k}>{v}{c[k] ? ` · ${c[k]}` : ""}</TabLink>
        ))}
        <form className="ml-auto"><input name="q" defaultValue={sp.q} placeholder="Code, name, phone…" className="field w-56 py-2" /></form>
      </div>
      <div className="card overflow-x-auto">
        {orders.length === 0 ? <Empty>No orders here.</Empty> : (
          <table className="w-full min-w-[820px]">
            <thead><tr><th className="th">Order</th><th className="th">Customer</th><th className="th">Items</th><th className="th">Delivery</th><th className="th">Status</th><th className="th">Payment</th><th className="th text-right">Total</th><th className="th"></th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-cream-50">
                  <td className="td"><Link href={`/admin/orders/${o.id}`} className="font-medium underline-offset-4 hover:underline">{o.code}</Link><div className="text-xs text-forest-900/50">{date(o.createdAt)}</div></td>
                  <td className="td">{o.customerName}<div className="text-xs text-forest-900/50">{o.phone}</div></td>
                  <td className="td max-w-[220px] truncate text-forest-900/70">{o.items.map((i) => `${i.quantity}× ${i.name}${i.message ? ` ("${i.message}")` : ""}`).join(", ")}</td>
                  <td className="td">{o.deliveryDate ? date(o.deliveryDate) : "Not set"}<div className="text-xs text-forest-900/50">{o.area}</div></td>
                  <td className="td"><Badge value={o.status} label={ORDER_STATUS[o.status]} /></td>
                  <td className="td"><Badge value={o.paymentStatus} /> <span className="text-xs text-forest-900/45">{o.paymentMethod}</span></td>
                  <td className="td text-right font-medium">{rs(o.total)}</td>
                  <td className="td text-right"><Link href={`/admin/orders/${o.id}/invoice`} className="text-xs font-medium text-forest-700 hover:underline">Invoice</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
