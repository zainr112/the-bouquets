import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { db } from "@/lib/db";
import { rs } from "@/lib/format";
import { PageHead, Empty, TabLink } from "@/components/admin/ui";
import PrintButton from "@/components/admin/PrintButton";

export const metadata = { title: "Stock at bakeries" };

const VIEWS = { net: "At bakery now", delivered: "Delivered", returned: "Returned" } as const;
type View = keyof typeof VIEWS;

export default async function StockTable({ searchParams }: { searchParams: Promise<{ view?: string; all?: string }> }) {
  await requireOwner();
  const sp = await searchParams;
  const view: View = sp.view === "delivered" || sp.view === "returned" ? sp.view : "net";
  const showAll = sp.all === "1";

  const accounts = await db.bakeryAccount.findMany({
    where: showAll ? {} : { active: true },
    orderBy: [{ name: "asc" }, { branch: "asc" }],
    include: { invoices: { select: { items: { select: { name: true, quantity: true, unitPrice: true } } } }, returns: { select: { name: true, quantity: true, credit: true } } },
  });

  // cell[product][accountId] = { delivered, returned, value }
  const cell = new Map<string, Map<string, { delivered: number; returned: number; value: number }>>();
  const get = (name: string, acc: string) => {
    if (!cell.has(name)) cell.set(name, new Map());
    const row = cell.get(name)!;
    if (!row.has(acc)) row.set(acc, { delivered: 0, returned: 0, value: 0 });
    return row.get(acc)!;
  };
  for (const a of accounts) {
    for (const inv of a.invoices) for (const it of inv.items) { const c = get(it.name, a.id); c.delivered += it.quantity; c.value += it.quantity * it.unitPrice; }
    for (const r of a.returns) { const c = get(r.name, a.id); c.returned += r.quantity; c.value -= r.credit; }
  }
  const pick = (c?: { delivered: number; returned: number }) => (!c ? 0 : view === "net" ? c.delivered - c.returned : view === "delivered" ? c.delivered : c.returned);
  const products = [...cell.keys()]
    .map((name) => ({ name, total: accounts.reduce((n, a) => n + pick(cell.get(name)!.get(a.id)), 0) }))
    .filter((p) => accounts.some((a) => pick(cell.get(p.name)!.get(a.id)) !== 0))
    .sort((x, y) => y.total - x.total || x.name.localeCompare(y.name));
  const colTotal = (id: string) => products.reduce((n, p) => n + pick(cell.get(p.name)!.get(id)), 0);
  const colValue = (id: string) => [...cell.values()].reduce((n, row) => n + (row.get(id)?.value ?? 0), 0);
  const grand = products.reduce((n, p) => n + p.total, 0);
  const grandValue = accounts.reduce((n, a) => n + colValue(a.id), 0);
  const href = (patch: Record<string, string | undefined>) => {
    const q = new URLSearchParams(Object.entries({ view: view === "net" ? undefined : view, all: showAll ? "1" : undefined, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/admin/finance/stock${q.size ? `?${q}` : ""}`;
  };

  const sticky = "sticky left-0 z-10";
  return (
    <>
      <PageHead title="Stock at bakeries" sub="Every product at every branch, from your delivery invoices and stock taken back.">
        <PrintButton />
      </PageHead>

      <div className="no-print mb-5 flex flex-wrap items-center gap-2">
        {(Object.keys(VIEWS) as View[]).map((v) => <TabLink key={v} href={href({ view: v === "net" ? undefined : v })} active={view === v}>{VIEWS[v]}</TabLink>)}
        <Link href={href({ all: showAll ? undefined : "1" })} className="ml-auto text-sm text-forest-700 hover:underline">
          {showAll ? "Hide inactive bakeries" : "Include inactive bakeries"}
        </Link>
      </div>

      <div className="card overflow-hidden">
        {products.length === 0 || accounts.length === 0 ? (
          <Empty>No stock {view === "returned" ? "taken back" : "delivered"} yet.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-forest-900/10">
                  <th className={`th ${sticky} min-w-36 bg-white md:min-w-48`}>Product</th>
                  {accounts.map((a) => (
                    <th key={a.id} className="th whitespace-nowrap text-right">
                      <Link href={`/admin/finance/accounts/${a.id}`} className="hover:text-forest-900">
                        {a.name}<span className="block font-normal normal-case tracking-normal text-forest-900/60">{a.branch}{!a.active && " (inactive)"}</span>
                      </Link>
                    </th>
                  ))}
                  <th className="th text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.name} className="hover:bg-cream-50/60">
                    <td className={`td ${sticky} bg-white font-medium`}>{p.name}</td>
                    {accounts.map((a) => {
                      const c = cell.get(p.name)!.get(a.id);
                      const v = pick(c);
                      return (
                        <td key={a.id} className={`td text-right tabular-nums ${v === 0 ? "text-forest-900/25" : v < 0 ? "text-red-700" : ""}`}
                          title={c ? `Delivered ${c.delivered} · Returned ${c.returned}` : undefined}>
                          {v === 0 ? "–" : v}
                        </td>
                      );
                    })}
                    <td className="td text-right font-semibold tabular-nums">{p.total}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-forest-900/20 font-semibold">
                  <td className={`td ${sticky} bg-white`}>Total items</td>
                  {accounts.map((a) => <td key={a.id} className="td text-right tabular-nums">{colTotal(a.id)}</td>)}
                  <td className="td text-right tabular-nums">{grand}</td>
                </tr>
                {view === "net" && (
                  <tr className="text-forest-900/70">
                    <td className={`td ${sticky} bg-white`}>Stock value</td>
                    {accounts.map((a) => <td key={a.id} className="td whitespace-nowrap text-right tabular-nums">{rs(colValue(a.id))}</td>)}
                    <td className="td whitespace-nowrap text-right tabular-nums">{rs(grandValue)}</td>
                  </tr>
                )}
              </tfoot>
            </table>
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-forest-900/50">
        &ldquo;At bakery now&rdquo; is delivered minus taken back. Stock value is what was invoiced minus credits for stock taken back. Hover a number to see both counts.
      </p>
    </>
  );
}
