import { requireOwner } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { rs, date, waLink } from "@/lib/format";
import { monthStart } from "@/lib/finance";
import Invoice from "@/components/admin/Invoice";
import PrintButton from "@/components/admin/PrintButton";
import { WhatsAppIcon } from "@/components/store/icons";

/** The page title is also the file name when the statement is saved as a PDF. */
export async function generateMetadata({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ m?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const a = await db.bakeryAccount.findUnique({ where: { id }, select: { name: true, branch: true } });
  const when = sp.m === "all" ? "all time" : (sp.m ? new Date(sp.m + "-01T00:00:00") : new Date()).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  return { title: { absolute: a ? `Statement - ${a.name} ${a.branch} - ${when}` : "Statement" } };
}

/** What the bakery sold in a month, what it paid, and what it owes now. */
export default async function Statement({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ m?: string }> }) {
  await requireOwner();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const now = new Date();
  const from = sp.m === "all" ? new Date(2000, 0, 1) : monthStart(sp.m ? new Date(sp.m + "-01T00:00:00") : now);
  const to = sp.m === "all" ? new Date(2100, 0, 1) : new Date(from.getFullYear(), from.getMonth() + 1, 1);
  const [a, s] = await Promise.all([
    db.bakeryAccount.findUnique({ where: { id }, include: { sales: { orderBy: { date: "asc" } }, payments: { orderBy: { date: "asc" } } } }),
    getSettings(),
  ]);
  if (!a) notFound();

  const inRange = (d: Date) => d >= from && d < to;
  const before = (d: Date) => d < from;
  const value = (x: { quantity: number; unitPrice: number }) => x.quantity * x.unitPrice;
  const broughtForward = a.sales.filter((x) => before(x.date)).reduce((n, x) => n + value(x), 0) - a.payments.filter((p) => before(p.date)).reduce((n, p) => n + p.amount, 0);
  const sales = a.sales.filter((x) => inRange(x.date));
  const lines = [...sales.reduce((m, x) => {
    const k = `${x.name}|${x.unitPrice}`;
    const cur = m.get(k) ?? { id: k, name: x.name, quantity: 0, unit: x.unitPrice };
    cur.quantity += x.quantity;
    return m.set(k, cur);
  }, new Map<string, { id: string; name: string; quantity: number; unit: number }>()).values()];
  const sold = sales.reduce((n, x) => n + value(x), 0);
  const payments = a.payments.filter((p) => inRange(p.date));
  const paid = payments.reduce((n, p) => n + p.amount, 0);
  const due = broughtForward + sold - paid;
  const period = sp.m === "all" ? "All time" : from.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const months = Array.from({ length: 12 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - i, 1));
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  const msg = `Assalam o Alaikum. Statement from The Bouquets for ${a.name} ${a.branch}, ${period}: sales ${rs(sold)}, payments ${rs(paid)}, balance due ${rs(due)}. Thank you.`;

  return (
    <>
      <div className="no-print mb-6 flex flex-wrap items-center gap-2">
        <Link href={`/admin/finance/accounts/${a.id}`} className="text-sm text-forest-700">← {a.name} · {a.branch}</Link>
        <form className="ml-auto flex gap-2">
          <select name="m" defaultValue={sp.m === "all" ? "all" : key(from)} className="field py-2">
            {months.map((m) => <option key={key(m)} value={key(m)}>{m.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</option>)}
            <option value="all">All time</option>
          </select>
          <button className="btn-ghost py-2">Show</button>
        </form>
        {a.contactPhone && <a href={waLink(a.contactPhone, msg)} target="_blank" rel="noreferrer" className="btn-ghost"><WhatsAppIcon className="h-4 w-4" /> Send on WhatsApp</a>}
        <PrintButton />
      </div>

      <Invoice
        title="Statement"
        number={`${a.name} ${a.branch}`}
        business={{ address: s.businessAddress, whatsapp: s.whatsapp, instagram: s.instagram }}
        billedTo={<>
          <div className="font-medium">{a.name}</div>
          <div>{a.branch} branch</div>
          {a.address && <div className="text-neutral-600">{a.address}</div>}
          {a.contactName && <div className="text-neutral-600">Attn: {a.contactName}</div>}
        </>}
        meta={[["Statement date", date(now)], ["Period", period]]}
        items={lines}
        totals={[
          ...(sp.m === "all" ? [] : [["Brought forward", rs(broughtForward)] as [string, string]]),
          ["Sold this period", rs(sold)],
          ...payments.map((p) => [`Payment, ${date(p.date)}`, `− ${rs(p.amount)}`] as [string, string]),
        ]}
        totalLabel="Balance due"
        total={due}
        bankDetails={due > 0 ? s.bankDetails : undefined}
        footer="Sale or return: you pay only for what you sell"
      />
    </>
  );
}
