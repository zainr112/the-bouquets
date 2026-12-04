"use client";
import { useState } from "react";
import { rs, todayISO } from "@/lib/format";
import { addSales } from "@/app/admin/actions";
import type { StockLine } from "@/lib/finance";

type Mode = "count" | "sold";
type Row = { name: string; productId: string | null; atBakery: number; unitPrice: number; quantity: number; left: number | null };

/**
 * Two ways to record what a bakery sold:
 * - Stock count (weekly update): type how many pieces are LEFT; sold = at bakery minus left.
 * - Pieces sold: type how many were sold directly.
 */
export default function SalesForm({ accountId, stock }: { accountId: string; stock: StockLine[] }) {
  const rowsFrom = (): Row[] => stock.map((s) => ({ name: s.name, productId: s.productId, atBakery: s.atBakery, unitPrice: s.unitPrice, quantity: 0, left: null }));
  const [mode, setMode] = useState<Mode>("count");
  const [rows, setRows] = useState(rowsFrom);
  const [key, setKey] = useState(0);
  const set = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const soldOf = (r: Row) => (mode === "count" ? (r.left == null ? 0 : r.atBakery - r.left) : r.quantity || 0);
  const tooMany = mode === "count" && rows.some((r) => r.left != null && r.left > r.atBakery);
  const units = rows.reduce((n, r) => n + Math.max(0, soldOf(r)), 0);
  const total = rows.reduce((n, r) => n + Math.max(0, soldOf(r)) * (r.unitPrice || 0), 0);
  const counted = rows.filter((r) => r.left != null).length;

  if (!stock.length) return <p className="text-sm text-forest-900/50">Deliver stock first, then record what the bakery sells.</p>;

  const tab = (m: Mode, label: string) => (
    <button type="button" onClick={() => { setMode(m); setRows(rowsFrom()); }} aria-pressed={mode === m}
      className={`flex-1 rounded-[3px] px-3 py-2 text-sm font-medium transition ${mode === m ? "bg-forest-900 text-cream-50" : "text-forest-900/60 hover:text-forest-900"}`}>
      {label}
    </button>
  );

  return (
    <form
      key={key}
      action={async (fd) => { await addSales(fd); setRows(rowsFrom()); setKey((k) => k + 1); }}
      className="space-y-4"
    >
      <input type="hidden" name="accountId" value={accountId} />
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="lines" value={JSON.stringify(rows.map((r) => ({ ...r, quantity: soldOf(r) })))} />

      <div className="flex gap-1 rounded-[4px] border border-forest-900/15 p-1">
        {tab("count", "Stock left")}
        {tab("sold", "Pieces sold")}
      </div>
      <p className="text-xs text-forest-900/55">
        {mode === "count"
          ? "Type how many pieces the bakery says are left. Leave a row empty if it was not counted."
          : "Type how many pieces of each product were sold."}
      </p>

      <div className="w-44"><label className="label">Date</label><input type="date" name="date" defaultValue={todayISO()} className="field" /></div>
      <ul className="divide-y divide-forest-900/10 border-y border-forest-900/10">
        {rows.map((r, i) => {
          const sold = soldOf(r);
          const bad = mode === "count" && r.left != null && r.left > r.atBakery;
          return (
            <li key={r.name} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
              <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
                <div className="font-medium">{r.name}</div>
                <div className={`text-xs ${bad ? "text-rose-700" : "text-forest-900/55"}`}>
                  {r.atBakery} at bakery
                  {mode === "count" && r.left != null && (bad ? " · more than delivered" : ` · ${sold} sold, ${rs(Math.max(0, sold) * (r.unitPrice || 0))}`)}
                  {mode === "sold" && sold > 0 && ` · ${rs(sold * (r.unitPrice || 0))}`}
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-forest-900/60">
                {mode === "count" ? "Left" : "Sold"}
                {mode === "count" ? (
                  <input type="number" min={0} max={r.atBakery} inputMode="numeric" value={r.left ?? ""} placeholder="?"
                    onChange={(e) => set(i, { left: e.target.value === "" ? null : Number(e.target.value) })}
                    className={`field w-20 py-2 ${bad ? "!border-rose-700" : ""}`} aria-label={`${r.name} left`} />
                ) : (
                  <input type="number" min={0} inputMode="numeric" value={r.quantity || ""} placeholder="0"
                    onChange={(e) => set(i, { quantity: Number(e.target.value) })} className="field w-20 py-2" aria-label={`${r.name} sold`} />
                )}
              </label>
              <label className="flex items-center gap-2 text-xs text-forest-900/60">
                Rs
                <input type="number" min={0} inputMode="numeric" value={r.unitPrice} onChange={(e) => set(i, { unitPrice: Number(e.target.value) })} className="field w-24 py-2" aria-label={`${r.name} price`} />
              </label>
            </li>
          );
        })}
      </ul>
      {tooMany && <p className="text-xs text-rose-700">A count is higher than what we delivered. Check the number, or record a new delivery first.</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-sm text-forest-900/60">
          {units} sold · <span className="font-medium text-forest-900">{rs(total)}</span> added to the balance
        </span>
        <button disabled={tooMany || (mode === "count" ? counted === 0 : units <= 0)} className="btn-primary">
          {mode === "count" ? "Save stock update" : "Save sales"}
        </button>
      </div>
    </form>
  );
}
