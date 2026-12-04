import { requireOwner } from "@/lib/auth";
import Link from "next/link";
import { db } from "@/lib/db";
import { rs, date, EXPENSE_CATEGORIES } from "@/lib/format";
import { accountSummaries, invoiceStatus, monthStart } from "@/lib/finance";
import { PageHead, Stat, Badge, Empty } from "@/components/admin/ui";

export default async function FinanceOverview({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  await requireOwner();
  const sp = await searchParams;
  const now = new Date();
  const base = sp.m ? new Date(sp.m + "-01T00:00:00") : now;
  const from = monthStart(base);
  const to = new Date(from.getFullYear(), from.getMonth() + 1, 1);
  const range = { gte: from, lt: to };

  const [accounts, orders, invoices, payments, expenses, openInvoices] = await Promise.all([
    accountSummaries(),
    db.order.findMany({ where: { createdAt: range, status: { not: "CANCELLED" } } }),
    db.invoice.aggregate({ _sum: { total: true }, _count: true, where: { issueDate: range } }),
    db.payment.aggregate({ _sum: { amount: true }, where: { date: range } }),
    db.expense.groupBy({ by: ["category"], _sum: { amount: true }, where: { date: range } }),
    db.invoice.findMany({ include: { account: true, payments: true }, orderBy: { dueDate: "asc" } }),
  ]);

  const orderRevenue = orders.reduce((n, o) => n + o.total, 0);
  const orderCollected = orders.filter((o) => o.paymentStatus === "PAID").reduce((n, o) => n + o.total, 0);
  const bakeryInvoiced = invoices._sum.total ?? 0;
  const bakeryReceived = payments._sum.amount ?? 0;
  const expenseTotal = expenses.reduce((n, e) => n + (e._sum.amount ?? 0), 0);
  const outstanding = accounts.reduce((n, a) => n + Math.max(0, a.balance), 0);
  const unpaid = openInvoices
    .map((i) => ({ ...i, paid: i.payments.reduce((n, p) => n + p.amount, 0) }))
    .map((i) => ({ ...i, status: invoiceStatus(i.total, i.paid, i.dueDate) }))
    .filter((i) => i.status !== "PAID");

  const months = Array.from({ length: 12 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - i, 1));
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

  return (
    <>
      <PageHead title="Finance" sub={from.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}>
        <form className="flex gap-2">
          <select name="m" defaultValue={key(from)} className="field py-2">
            {months.map((m) => <option key={key(m)} value={key(m)}>{m.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</option>)}
          </select>
          <button className="btn-ghost py-2">Show</button>
        </form>
      </PageHead>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat tone="dark" label="Money in" value={rs(orderCollected + bakeryReceived)} hint="Paid orders + bakery payments" />
        <Stat label="Expenses" value={rs(expenseTotal)} />
        <Stat tone="sage" label="Net cash" value={rs(orderCollected + bakeryReceived - expenseTotal)} hint="Money in − expenses" />
        <Stat tone="blush" label="Owed to you" value={rs(outstanding)} hint="All bakery balances, all time" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-4 text-2xl">Sales this month</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt>Orders ({orders.length})</dt><dd className="font-medium">{rs(orderRevenue)}</dd></div>
            <div className="flex justify-between pl-4 text-forest-900/60"><dt>of which collected</dt><dd>{rs(orderCollected)}</dd></div>
            <div className="flex justify-between"><dt>Stock invoiced to bakeries ({invoices._count})</dt><dd className="font-medium">{rs(bakeryInvoiced)}</dd></div>
            <div className="flex justify-between pl-4 text-forest-900/60"><dt>Payments received from bakeries</dt><dd>{rs(bakeryReceived)}</dd></div>
            <div className="flex justify-between border-t border-forest-900/10 pt-3 text-base font-medium"><dt>Total sales</dt><dd>{rs(orderRevenue + bakeryInvoiced)}</dd></div>
          </dl>
        </div>
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-2xl">Expenses by category</h2><Link href="/admin/finance/expenses" className="text-sm text-forest-700">Add / view</Link></div>
          {expenses.length === 0 ? <p className="text-sm text-forest-900/50">No expenses logged this month.</p> : (
            <ul className="space-y-3">
              {expenses.sort((a, b) => (b._sum.amount ?? 0) - (a._sum.amount ?? 0)).map((e) => {
                const pct = expenseTotal ? ((e._sum.amount ?? 0) / expenseTotal) * 100 : 0;
                return (
                  <li key={e.category} className="text-sm">
                    <div className="mb-1 flex justify-between"><span>{EXPENSE_CATEGORIES[e.category]}</span><span>{rs(e._sum.amount ?? 0)}</span></div>
                    <div className="h-1.5 rounded-full bg-cream-200"><div className="h-full rounded-full bg-forest-600" style={{ width: `${pct}%` }} /></div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 card overflow-x-auto">
        <div className="flex items-center justify-between px-5 py-4"><h2 className="text-2xl">Bakery accounts</h2><Link href="/admin/finance/accounts" className="text-sm text-forest-700">All accounts</Link></div>
        <table className="w-full min-w-[640px]">
          <thead><tr><th className="th">Account</th><th className="th text-right">Invoiced</th><th className="th text-right">Paid</th><th className="th text-right">Returns</th><th className="th text-right">Balance</th></tr></thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.id} className="hover:bg-cream-50">
                <td className="td"><Link href={`/admin/finance/accounts/${a.id}`} className="font-medium">{a.name} · {a.branch}</Link>{a.overdueCount > 0 && <span className="ml-2"><Badge value="OVERDUE" label={`${a.overdueCount} overdue`} /></span>}</td>
                <td className="td text-right">{rs(a.invoiced)}</td>
                <td className="td text-right">{rs(a.paid)}</td>
                <td className="td text-right">{rs(a.credited)}</td>
                <td className="td text-right font-medium">{rs(a.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 card overflow-x-auto">
        <h2 className="px-5 py-4 text-2xl">Unpaid invoices</h2>
        {unpaid.length === 0 ? <Empty>All invoices are paid up. Lovely.</Empty> : (
          <table className="w-full min-w-[640px]">
            <thead><tr><th className="th">Invoice</th><th className="th">Bakery</th><th className="th">Due</th><th className="th">Status</th><th className="th text-right">Remaining</th></tr></thead>
            <tbody>
              {unpaid.map((i) => (
                <tr key={i.id} className="hover:bg-cream-50">
                  <td className="td"><Link href={`/admin/finance/invoices/${i.id}`} className="font-medium">{i.number}</Link></td>
                  <td className="td">{i.account.name} · {i.account.branch}</td>
                  <td className="td">{date(i.dueDate)}</td>
                  <td className="td"><Badge value={i.status} /></td>
                  <td className="td text-right font-medium">{rs(i.total - i.paid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
