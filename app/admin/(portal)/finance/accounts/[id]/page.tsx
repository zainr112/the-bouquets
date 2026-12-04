import { requireOwner } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Truck, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { rs, date, todayISO } from "@/lib/format";
import { invoiceStatus, stockAtBranch } from "@/lib/finance";
import { PageHead, Stat, Badge, Empty } from "@/components/admin/ui";
import AccountForm from "@/components/admin/AccountForm";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { addPayment, addReturn, deletePayment, deleteReturn } from "../../../../actions";

export default async function AccountDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  const [a, products] = await Promise.all([
    db.bakeryAccount.findUnique({
      where: { id },
      include: {
        invoices: { include: { items: true, payments: true }, orderBy: { issueDate: "desc" } },
        payments: { include: { invoice: true }, orderBy: { date: "desc" } },
        returns: { orderBy: { date: "desc" } },
      },
    }),
    db.product.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!a) notFound();

  const invoiced = a.invoices.reduce((n, i) => n + i.total, 0);
  const paid = a.payments.reduce((n, p) => n + p.amount, 0);
  const credited = a.returns.reduce((n, r) => n + r.credit, 0);
  const balance = invoiced - paid - credited;
  const invs = a.invoices.map((i) => {
    const p = i.payments.reduce((n, x) => n + x.amount, 0);
    return { ...i, paid: p, status: invoiceStatus(i.total, p, i.dueDate) };
  });
  const stock = stockAtBranch(a.invoices.flatMap((i) => i.items), a.returns);
  const today = todayISO();

  return (
    <>
      <PageHead title={`${a.name} · ${a.branch}`} sub={[a.contactName, a.contactPhone, a.address].filter(Boolean).join(" · ") || "Add contact details below"}>
        {a.contactPhone && <a href={`tel:${a.contactPhone}`} className="btn-ghost"><Phone className="h-4 w-4" /> Call</a>}
        <Link href={`/admin/finance/accounts/${a.id}/deliver`} className="btn-primary"><Truck className="h-4 w-4" /> Deliver stock</Link>
      </PageHead>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat tone="dark" label="Balance owed" value={rs(balance)} hint={`${a.paymentTerms}-day terms`} />
        <Stat label="Total invoiced" value={rs(invoiced)} hint={`${a.invoices.length} deliveries`} />
        <Stat tone="sage" label="Total paid" value={rs(paid)} hint={`${a.payments.length} payments`} />
        <Stat tone="blush" label="Returns credited" value={rs(credited)} hint={`${a.returns.reduce((n, r) => n + r.quantity, 0)} units`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="card overflow-x-auto">
          <h2 className="px-5 py-4 text-2xl">Invoices</h2>
          {invs.length === 0 ? <Empty>No stock delivered yet. Click &ldquo;Deliver stock&rdquo; to raise the first invoice.</Empty> : (
            <table className="w-full min-w-[560px]">
              <thead><tr><th className="th">Invoice</th><th className="th">Delivered</th><th className="th">Due</th><th className="th">Status</th><th className="th text-right">Total</th></tr></thead>
              <tbody>
                {invs.map((i) => (
                  <tr key={i.id} className="hover:bg-cream-50">
                    <td className="td"><Link href={`/admin/finance/invoices/${i.id}`} className="font-medium underline-offset-4 hover:underline">{i.number}</Link><div className="text-xs text-forest-900/50">{i.items.reduce((n, x) => n + x.quantity, 0)} units</div></td>
                    <td className="td">{date(i.issueDate)}</td>
                    <td className="td">{date(i.dueDate)}</td>
                    <td className="td"><Badge value={i.status} /></td>
                    <td className="td text-right">{rs(i.total)}{i.paid > 0 && i.paid < i.total && <div className="text-xs text-forest-900/50">{rs(i.total - i.paid)} left</div>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="card p-5">
          <h2 className="mb-1 text-2xl">Stock placed here</h2>
          <p className="mb-4 text-xs text-forest-900/50">Delivered minus returned, all time.</p>
          {stock.length === 0 ? <p className="text-sm text-forest-900/50">Nothing yet.</p> : (
            <ul className="divide-y divide-forest-900/5 text-sm">
              {stock.map((s) => (
                <li key={s.name} className="flex items-center justify-between py-2.5">
                  <span>{s.name}</span>
                  <span className="text-right"><span className="font-medium">{s.net}</span> <span className="text-xs text-forest-900/45">({s.delivered} in{s.returned ? ` · ${s.returned} back` : ""})</span></span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-1 text-2xl">Record a payment</h2>
          <p className="mb-4 text-xs text-forest-900/50">For this bakery only. If one payment covers several bakeries, use <Link href="/admin/finance/payments" className="underline">Payments received</Link>.</p>
          <form action={addPayment} className="grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="accountId" value={a.id} />
            <div><label className="label">Amount (Rs.) *</label><input name="amount" type="number" min={1} required className="field" /></div>
            <div><label className="label">Date</label><input name="date" type="date" defaultValue={today} className="field" /></div>
            <div><label className="label">Method</label><select name="method" className="field"><option value="CASH">Cash</option><option value="BANK">Bank transfer</option><option value="CHEQUE">Cheque</option></select></div>
            <div><label className="label">Against invoice</label>
              <select name="invoiceId" className="field"><option value="">General / on account</option>
                {invs.filter((i) => i.status !== "PAID").map((i) => <option key={i.id} value={i.id}>{i.number} · {rs(i.total - i.paid)} left</option>)}
              </select>
            </div>
            <div className="sm:col-span-2"><label className="label">Reference</label><input name="reference" className="field" placeholder="Cheque no., transaction ID…" /></div>
            <div className="sm:col-span-2"><button className="btn-primary">Save payment</button></div>
          </form>
          {a.payments.length > 0 && (
            <ul className="mt-6 divide-y divide-forest-900/5 border-t border-forest-900/10 text-sm">
              {a.payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div><div className="font-medium">{rs(p.amount)} <span className="font-normal text-forest-900/50">· {p.method.toLowerCase()}</span></div>
                    <div className="text-xs text-forest-900/50">{date(p.date)}{p.invoice ? ` · ${p.invoice.number}` : ""}{p.reference ? ` · ${p.reference}` : ""}</div></div>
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
          <p className="mb-4 text-xs text-forest-900/50">Unsold or damaged items collected from the bakery. The credit is taken off their balance.</p>
          <form action={addReturn} className="grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="accountId" value={a.id} />
            <div className="sm:col-span-2"><label className="label">Product *</label>
              <select name="productId" required className="field"><option value="">Select…</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            </div>
            <div><label className="label">Quantity *</label><input name="quantity" type="number" min={1} required className="field" /></div>
            <div><label className="label">Credit (Rs.)</label><input name="credit" type="number" min={0} defaultValue={0} className="field" /></div>
            <div><label className="label">Date</label><input name="date" type="date" defaultValue={today} className="field" /></div>
            <div><label className="label">Reason</label><input name="reason" className="field" placeholder="Wilted, unsold…" /></div>
            <div className="sm:col-span-2"><button className="btn-ghost">Save return</button></div>
          </form>
          {a.returns.length > 0 && (
            <ul className="mt-6 divide-y divide-forest-900/5 border-t border-forest-900/10 text-sm">
              {a.returns.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div><div className="font-medium">{r.quantity}× {r.name}</div><div className="text-xs text-forest-900/50">{date(r.date)} · credit {rs(r.credit)}{r.reason ? ` · ${r.reason}` : ""}</div></div>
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
