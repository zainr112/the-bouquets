"use client";
import { useState } from "react";
import { rs, todayISO } from "@/lib/format";
import { addSales } from "@/app/admin/actions";
import type { StockLine } from "@/lib/finance";

/** One row per item at the bakery: type how many sold since the last count. */
export default function SalesForm({ accountId, stock }: { accountId: string; stock: StockLine[] }) {
  const rowsFrom = () => stock.map((s) => ({ name: s.name, productId: s.productId, atBakery: s.atBakery, unitPrice: s.unitPrice, quantity: 0 }));
  const [rows, setRows] = useState(rowsFrom);
  const [key, setKey] = useState(0);
  const set = (i: number, patch: Partial<(typeof rows)[number]>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const total = rows.reduce((n, r) => n + (r.quantity || 0) * (r.unitPrice || 0), 0);
  const units = rows.reduce((n, r) => n + (r.quantity || 0), 0);

  if (!stock.length) return <p className="text-sm text-forest-900/50">Deliver stock first, then record what the bakery sells.</p>;

  return (
    <form
      key={key}
      action={async (fd) => { await addSales(fd); setRows(rowsFrom()); setKey((k) => k + 1); }}
      className="space-y-4"
    >
      <input type="hidden" name="accountId" value={accountId} />
      <input type="hidden" name="lines" value={JSON.stringify(rows)} />
      <div className="w-44"><label className="label">Date</label><input type="date" name="date" defaultValue={todayISO()} className="field" /></div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm">
          <thead><tr><th className="th !px-2">Item</th><th className="th !px-2 text-right">At bakery</th><th className="th !px-2">Sold</th><th className="th !px-2">Price</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.name}>
                <td className="td !px-2 font-medium">{r.name}</td>
                <td className="td !px-2 text-right text-forest-900/60">{r.atBakery}</td>
                <td className="td !px-2"><input type="number" min={0} value={r.quantity || ""} placeholder="0" onChange={(e) => set(i, { quantity: Number(e.target.value) })} className="field w-20 py-2" aria-label={`${r.name} sold`} /></td>
                <td className="td !px-2"><input type="number" min={0} value={r.unitPrice} onChange={(e) => set(i, { unitPrice: Number(e.target.value) })} className="field w-24 py-2" aria-label={`${r.name} price`} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-forest-900/10 pt-4">
        <span className="text-sm text-forest-900/60">{units} sold · <span className="font-medium text-forest-900">{rs(total)}</span> added to the balance</span>
        <button disabled={units <= 0} className="btn-primary">Save sales</button>
      </div>
    </form>
  );
}
