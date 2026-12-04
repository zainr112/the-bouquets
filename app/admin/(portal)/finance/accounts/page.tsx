import { requireOwner } from "@/lib/auth";
import Link from "next/link";
import { rs, date } from "@/lib/format";
import { accountSummaries } from "@/lib/finance";
import { PageHead, Badge } from "@/components/admin/ui";

export default async function Accounts() {
  await requireOwner();
  const accounts = await accountSummaries();
  return (
    <>
      <PageHead title="Bakery accounts" sub="Every bakery branch that stocks your products. Deliver stock, raise invoices and record payments here.">
        <Link href="/admin/finance/stock" className="btn-ghost">Stock table</Link>
        <Link href="/admin/finance/payments" className="btn-ghost">Record combined payment</Link>
        <Link href="/admin/finance/accounts/new" className="btn-primary">+ Add bakery</Link>
      </PageHead>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {accounts.map((a) => (
          <Link key={a.id} href={`/admin/finance/accounts/${a.id}`} className={`card group p-6 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-forest-900/5 ${a.active ? "" : "opacity-60"}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="font-display text-2xl leading-tight">{a.name}</div>
                <div className="text-sm font-medium text-forest-700">{a.branch}</div>
              </div>
              {a.overdueCount > 0 ? <Badge value="OVERDUE" label={`${a.overdueCount} overdue`} /> : !a.active ? <Badge value="CANCELLED" label="inactive" /> : null}
            </div>
            <div className="mt-6 text-xs uppercase tracking-wider text-forest-900/45">Balance owed</div>
            <div className="font-display text-4xl">{rs(a.balance)}</div>
            <div className="mt-4 flex justify-between border-t border-forest-900/5 pt-4 text-xs text-forest-900/55">
              <span>{a.invoices.length} deliveries</span>
              <span>{a.lastDelivery ? `Last: ${date(a.lastDelivery)}` : "No deliveries yet"}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
