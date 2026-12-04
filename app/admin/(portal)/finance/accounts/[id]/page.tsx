import { requireOwner } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Truck, Phone, FileText } from "lucide-react";
import { db } from "@/lib/db";
import { rs, date, todayISO } from "@/lib/format";
import { stockAtBranch } from "@/lib/finance";
import { PageHead, Stat, Empty } from "@/components/admin/ui";
import AccountForm from "@/components/admin/AccountForm";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { addPayment, addReturn, deletePayment, deleteReturn, deleteSale, updateSale } from "../../../../actions";
import SalesForm from "./SalesForm";

export default async function AccountDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  const [a] = await Promise.all([
    db.bakeryAccount.findUnique({
      where: { id },
      include: {
        invoices: { include: { items: true }, orderBy: { issueDate: "desc" } },
        payments: { orderBy: { date: "desc" } },
        returns: { orderBy: { date: "desc" } },
        sales: { orderBy: [{ date: "desc" }, { createdAt: "desc" }] },
      },
    }),
  ]);
  if (!a) notFound();

  const delivered = a.invoices.reduce((n, i) => n + i.total, 0);
  const sold = a.sales.reduce((n, x) => n + x.quantity * x.unitPrice, 0);
  const paid = a.payments.reduce((n, p) => n + p.amount, 0);
  const balance = sold - paid;
  const stock = stockAtBranch([...a.invoices].reverse().flatMap((i) => i.items), a.sales, a.returns);
  const units = stock.reduce((n, x) => n + Math.max(0, x.atBakery), 0);
  const stockValue = stock.reduce((n, x) => n + Math.max(0, x.atBakery) * x.unitPrice, 0);
  const salesByDay = [...a.sales.reduce((m, x) => {
    const k = x.date.toISOString().slice(0, 10);
    m.set(k, [...(m.get(k) ?? []), x]);
    return m;
  }, new Map<string, typeof a.sales>()).entries()];
  const today = todayISO();

  return (
    <>
      <PageHead title={`${a.name} · ${a.branch}`} sub={[a.contactName, a.contactPhone, a.address].filter(Boolean).join(" · ") || "Add contact details below"}>
        {a.contactPhone && <a href={`tel:${a.contactPhone}`} className="btn-ghost"><Phone className="h-4 w-4" /> Call</a>}
        <Link href={`/admin/finance/accounts/${a.id}/statement`} className="btn-ghost"><FileText className="h-4 w-4" /> Statement</Link>
        <Link href={`/admin/finance/accounts/${a.id}/deliver`} className="btn-primary"><Truck className="h-4 w-4" /> Deliver stock</Link>
      </PageHead>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat tone="dark" label="Balance owed" value={rs(balance)} hint="Sold minus paid" />
        <Stat label="Sold" value={rs(sold)} hint={`${a.sales.reduce((n, x) => n + x.quantity, 0)} units`} />
        <Stat tone="sage" label="Paid" value={rs(paid)} hint={`${a.payments.length} payments`} />
        <Stat tone="blush" label="Stock at bakery" value={`${units} units`} hint={`Worth ${rs(stockValue)} · ${rs(delivered)} delivered`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr] [&>*]:min-w-0">
        <div className="card p-5">
          <h2 className="mb-1 text-2xl">Weekly stock update</h2>
          <p className="mb-4 text-xs text-forest-900/50">Enter how many pieces of each product are left at this branch. What sold is worked out for you and added to what they owe.</p>
          <SalesForm accountId={a.id} stock={stock.filter((x) => x.atBakery > 0)} />
        </div>
        <div className="card p-5">
          <h2 className="mb-1 text-2xl">Stock at the bakery</h2>
          <p className="mb-4 text-xs text-forest-900/50">Delivered minus sold minus taken back, all time.</p>
          {stock.length === 0 ? <p className="text-sm text-forest-900/50">Nothing yet.</p> : (
            <table className="w-full text-sm">
              <thead><tr><th className="th !px-2">Item</th><th className="th !px-2 text-right">In</th><th className="th !px-2 text-right">Sold</th><th className="th !px-2 text-right">Back</th><th className="th !px-2 text-right">Left</th></tr></thead>
              <tbody>
                {stock.map((x) => (
                  <tr key={x.name}>
                    <td className="td !px-2">{x.name}</td>
                    <td className="td !px-2 text-right text-forest-900/60">{x.delivered}</td>
                    <td className="td !px-2 text-right text-forest-900/60">{x.sold}</td>
                    <td className="td !px-2 text-right text-forest-900/60">{x.returned || "·"}</td>
                    <td className={`td !px-2 text-right font-semibold ${x.atBakery < 0 ? "text-rose-700" : ""}`}>{x.atBakery}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <div className="card overflow-x-auto">
          <h2 className="px-5 py-4 text-2xl">Delivery notes</h2>
          {a.invoices.length === 0 ? <Empty>No stock delivered yet. Click &ldquo;Deliver stock&rdquo; to make the first delivery note.</Empty> : (
            <table className="w-full min-w-[420px]">
              <thead><tr><th className="th">Note</th><th className="th">Date</th><th className="th text-right">Units</th><th className="th text-right">Value</th><th className="th" /></tr></thead>
              <tbody>
                {a.invoices.map((i) => (
                  <tr key={i.id} className="hover:bg-cream-50">
                    <td className="td"><Link href={`/admin/finance/invoices/${i.id}`} className="font-medium underline-offset-4 hover:underline">{i.number}</Link></td>
                    <td className="td">{date(i.issueDate)}</td>
                    <td className="td text-right">{i.items.reduce((n, x) => n + x.quantity, 0)}</td>
                    <td className="td text-right">{rs(i.total)}</td>
                    <td className="td text-right"><Link href={`/admin/finance/invoices/${i.id}/edit`} className="text-xs text-forest-700 hover:underline">Edit</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="card overflow-x-auto">
          <h2 className="px-5 py-4 text-2xl">Sales history</h2>
          {salesByDay.length === 0 ? <Empty>No sales recorded yet.</Empty> : (
            <ul className="divide-y divide-forest-900/5 border-t border-forest-900/5 text-sm">
              {salesByDay.map(([day, rows]) => (
                <li key={day} className="px-5 py-3">
                  <div className="mb-1.5 flex justify-between font-medium"><span>{date(rows[0].date)}</span><span>{rs(rows.reduce((n, x) => n + x.quantity * x.unitPrice, 0))}</span></div>
                  {rows.map((x) => (
                    <details key={x.id} className="group py-0.5 text-forest-900/65">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                        <span>{x.quantity} × {x.name} <span className="text-forest-900/40">@ {rs(x.unitPrice)}</span></span>
                        <span className="text-xs text-forest-700 group-open:hidden">Edit</span>
                      </summary>
                      <div className="mt-2 flex flex-wrap items-end gap-2 rounded-md bg-cream-50 p-3">
                        <form action={updateSale} className="flex flex-wrap items-end gap-2">
                          <input type="hidden" name="id" value={x.id} />
                          <label className="text-xs">Sold<input name="quantity" type="number" min={0} defaultValue={x.quantity} className="field mt-1 w-20 py-1.5" /></label>
                          <label className="text-xs">Price<input name="unitPrice" type="number" min={0} defaultValue={x.unitPrice} className="field mt-1 w-24 py-1.5" /></label>
                          <button className="btn-primary px-4 py-2 text-xs">Save</button>
                        </form>
                        <form action={deleteSale.bind(null, x.id)} className="ml-auto"><ConfirmButton message="Delete this sale? The pieces go back into stock at the bakery." className="py-2 text-xs text-rose-700/80 hover:text-rose-700">Remove</ConfirmButton></form>
                      </div>
                    </details>
                  ))}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <div className="card p-5">
          <h2 className="mb-1 text-2xl">Record a payment</h2>
          <p className="mb-4 text-xs text-forest-900/50">For this bakery only. If one payment covers several bakeries, use <Link href="/admin/finance/payments" className="underline">Payments received</Link>.</p>
          <form action={addPayment} className="grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="accountId" value={a.id} />
            <div><label className="label">Amount (Rs.) *</label><input name="amount" type="number" min={1} required className="field" /></div>
            <div><label className="label">Date</label><input name="date" type="date" defaultValue={today} className="field" /></div>
            <div><label className="label">Method</label><select name="method" className="field"><option value="CASH">Cash</option><option value="BANK">Bank transfer</option><option value="CHEQUE">Cheque</option></select></div>
            <div><label className="label">Reference</label><input name="reference" className="field" placeholder="Cheque no. or transaction ID" /></div>
            <div className="sm:col-span-2"><button className="btn-primary">Save payment</button></div>
          </form>
          {a.payments.length > 0 && (
            <ul className="mt-6 divide-y divide-forest-900/5 border-t border-forest-900/10 text-sm">
              {a.payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div><div className="font-medium">{rs(p.amount)} <span className="font-normal text-forest-900/50">· {p.method.toLowerCase()}</span></div>
                    <div className="text-xs text-forest-900/50">{date(p.date)}{p.reference ? ` · ${p.reference}` : ""}</div></div>
                  {p.batchId ? (
                    <Link href="/admin/finance/payments" className="text-xs text-forest-900/50 hover:text-forest-900">Combined payment</Link>
                  ) : (
                    <form action={deletePayment.bind(null, p.id)}><ConfirmButton message="Delete this payment?" className="text-xs text-rose-700/70 hover:text-rose-700">Remove</ConfirmButton></form>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <h2 className="mb-1 text-2xl">Take back stock</h2>
          <p className="mb-4 text-xs text-forest-900/50">Unsold or damaged items you collect from the bakery. They come off the stock count; nothing is charged.</p>
          <form action={addReturn} className="grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="accountId" value={a.id} />
            <div className="sm:col-span-2"><label className="label">Item *</label>
              <select name="item" required className="field"><option value="">Select an item</option>
                {stock.filter((x) => x.atBakery > 0).map((x) => <option key={x.name} value={x.productId ? `p:${x.productId}` : `n:${x.name}`}>{x.name} ({x.atBakery} at bakery)</option>)}
              </select>
            </div>
            <div><label className="label">Quantity *</label><input name="quantity" type="number" min={1} required className="field" /></div>
            <div><label className="label">Date</label><input name="date" type="date" defaultValue={today} className="field" /></div>
            <div><label className="label">Reason</label><input name="reason" className="field" placeholder="Wilted, unsold…" /></div>
            <div className="sm:col-span-2"><button className="btn-ghost">Save return</button></div>
          </form>
          {a.returns.length > 0 && (
            <ul className="mt-6 divide-y divide-forest-900/5 border-t border-forest-900/10 text-sm">
              {a.returns.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div><div className="font-medium">{r.quantity}× {r.name}</div><div className="text-xs text-forest-900/50">{date(r.date)}{r.reason ? ` · ${r.reason}` : ""}</div></div>
                  <form action={deleteReturn.bind(null, r.id)}><ConfirmButton message="Delete this return?" className="text-xs text-rose-700/70 hover:text-rose-700">Remove</ConfirmButton></form>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <details className="card mt-6 p-5">
        <summary className="cursor-pointer text-2xl font-display">Account details</summary>
        <div className="mt-5"><AccountForm a={a} /></div>
      </details>
    </>
  );
}
