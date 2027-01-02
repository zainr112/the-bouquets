import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { rs, date, ORDER_STATUS, todayISO } from "@/lib/format";
import { accountSummaries, monthStart } from "@/lib/finance";
import { PageHead, Stat, Badge, Empty } from "@/components/admin/ui";
import { isDue } from "@/lib/reminders";
import { requireUser } from "@/lib/auth";

export default async function Dashboard() {
  const me = await requireUser();
  const owner = me.role === "OWNER";
  const ms = monthStart();
  const [pending, monthOrders, recent, accounts, monthExpenses, productCount] = await Promise.all([
    db.order.count({ where: { status: "PENDING" } }),
    db.order.findMany({ where: { createdAt: { gte: ms }, status: { not: "CANCELLED" } } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    owner ? accountSummaries() : Promise.resolve([]),
    db.expense.aggregate({ _sum: { amount: true }, where: { date: { gte: ms } } }),
    db.product.count({ where: { active: true } }),
  ]);
  const onlineRevenue = monthOrders.reduce((n, o) => n + o.total, 0);
  const outstanding = accounts.reduce((n, a) => n + Math.max(0, a.balance), 0);
  const upcoming = await db.order.findMany({
    where: { status: { in: ["PENDING", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY"] }, deliveryDate: { gte: todayISO() } },
    orderBy: { deliveryDate: "asc" }, take: 6,
  });
  const [waitingReviews, reminders] = await Promise.all([
    db.review.count({ where: { orderId: { not: "" }, visible: false } }),
    db.reminder.findMany({ where: { active: true }, select: { day: true, sentYear: true } }),
  ]);
  const dueReminders = reminders.filter((r) => isDue(r)).length;
  const hour = Number(new Date().toLocaleString("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Karachi" }));

  return (
    <>
      <PageHead title={`${hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}, ${me.name.split(" ")[0]}`} sub={new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}>
        <Link href="/admin/orders/new" className="btn-ghost">Log an order</Link>
        <Link href="/admin/products/new" className="btn-primary">Add product</Link>
      </PageHead>
      {(dueReminders > 0 || waitingReviews > 0) && (
        <div className="mb-6 flex flex-wrap gap-2">
          {dueReminders > 0 && <Link href="/admin/reminders" className="rounded-full bg-butter-100 px-4 py-2 text-sm hover:bg-butter-200">🔔 {dueReminders} reminder{dueReminders > 1 ? "s" : ""} to send</Link>}
          {waitingReviews > 0 && <Link href="/admin/reviews" className="rounded-full bg-blush-200 px-4 py-2 text-sm hover:bg-blush-300">⭐ {waitingReviews} new review{waitingReviews > 1 ? "s" : ""} to approve</Link>}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat tone="dark" label="New orders" value={String(pending)} hint="Waiting for confirmation" />
        {owner ? (
          <>
            <Stat label="Order revenue · this month" value={rs(onlineRevenue)} hint={`${monthOrders.length} orders`} />
            <Stat tone="blush" label="Owed by bakeries" value={rs(outstanding)} hint="For what they have sold" />
            <Stat tone="sage" label="Expenses · this month" value={rs(monthExpenses._sum.amount ?? 0)} hint={`${productCount} live products`} />
          </>
        ) : (
          <>
            <Stat label="Orders · this month" value={String(monthOrders.length)} />
            <Stat label="Upcoming deliveries" value={String(upcoming.length)} />
            <Stat label="Live products" value={String(productCount)} />
          </>
        )}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="text-2xl">Latest orders</h2>
            <Link href="/admin/orders" className="flex items-center gap-1 text-sm text-forest-700">All orders <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          {recent.length === 0 ? <Empty>No orders yet. They&rsquo;ll show up here.</Empty> : (
            <table className="w-full">
              <tbody>
                {recent.map((o) => (
                  <tr key={o.id} className="hover:bg-cream-50">
                    <td className="td"><Link href={`/admin/orders/${o.id}`} className="font-medium">{o.code}</Link><div className="text-xs text-forest-900/50">{date(o.createdAt)}</div></td>
                    <td className="td">{o.customerName}<div className="text-xs text-forest-900/50">{o.area}</div></td>
                    <td className="td"><Badge value={o.status} label={ORDER_STATUS[o.status]} /></td>
                    <td className="td text-right">{rs(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="mb-3 text-2xl">Upcoming deliveries</h2>
            {upcoming.length === 0 ? <p className="text-sm text-forest-900/50">No scheduled deliveries.</p> : (
              <ul className="space-y-3">
                {upcoming.map((o) => (
                  <li key={o.id}>
                    <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-cream-50">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sage-100 text-center leading-none">
                        <div><div className="font-display text-lg">{new Date(o.deliveryDate).getDate()}</div><div className="text-[9px] uppercase">{new Date(o.deliveryDate).toLocaleString("en", { month: "short" })}</div></div>
                      </div>
                      <div className="flex-1 text-sm"><div className="font-medium">{o.customerName}</div><div className="text-forest-900/50">{o.area || "Lahore"} · {o.code}</div></div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {owner && <div className="card p-5">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-2xl">Bakery balances</h2><Link href="/admin/finance/accounts" className="text-sm text-forest-700">Manage</Link></div>
            <ul className="divide-y divide-forest-900/5">
              {accounts.filter((a) => a.active).map((a) => (
                <li key={a.id}>
                  <Link href={`/admin/finance/accounts/${a.id}`} className="flex justify-between py-2.5 text-sm">
                    <span>{a.name} · {a.branch}</span>
                    <span className={a.balance > 0 ? "font-medium" : "text-forest-900/45"}>{rs(a.balance)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>}
        </div>
      </div>
    </>
  );
}
