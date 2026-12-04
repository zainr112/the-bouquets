"use client";
import { useState } from "react";
import { Plus, Trash2, History } from "lucide-react";
import { rs, todayISO } from "@/lib/format";
import { createInvoice, updateInvoice } from "@/app/admin/actions";

type Line = { productId: string; name: string; quantity: number; unitPrice: number };

type Initial = { id: string; issueDate: string; notes: string; lines: Line[] };

/** Makes a delivery note, or edits one when `initial` is given. */
export default function DeliveryForm({ accountId, products, items, previous, initial }: { accountId: string; products: { id: string; name: string; price: number }[]; items: { name: string; price: number }[]; previous: Line[]; initial?: Initial }) {
  const [custom, setCustom] = useState<Record<number, boolean>>({});
  const [lines, setLines] = useState<Line[]>(initial?.lines.length ? initial.lines : [{ productId: "", name: "", quantity: 1, unitPrice: 0 }]);
  const [discount, setDiscount] = useState(0);
  const set = (i: number, patch: Partial<Line>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const pick = (i: number, v: string) => {
    setCustom((c) => ({ ...c, [i]: v === "other" }));
    if (v.startsWith("p:")) {
      const p = products.find((x) => x.id === v.slice(2));
      if (p) return set(i, { productId: p.id, name: p.name, unitPrice: Math.round(p.price * (1 - discount / 100)) });
    }
    if (v.startsWith("n:")) {
      const it = items.find((x) => x.name === v.slice(2));
      if (it) return set(i, { productId: "", name: it.name, unitPrice: it.price });
    }
    set(i, { productId: "", name: "" });
  };
  const valueOf = (l: Line, i: number) => (custom[i] ? "other" : l.productId ? `p:${l.productId}` : l.name ? `n:${l.name}` : "");
  const applyDiscount = (d: number) => {
    setDiscount(d);
    setLines((ls) => ls.map((l) => { const p = products.find((x) => x.id === l.productId); return p ? { ...l, unitPrice: Math.round(p.price * (1 - d / 100)) } : l; }));
  };
  const total = lines.reduce((n, l) => n + (l.quantity || 0) * (l.unitPrice || 0), 0);
  const today = todayISO();

  return (
    <form action={initial ? updateInvoice : createInvoice} className="space-y-6">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="accountId" value={accountId} />
      <input type="hidden" name="lines" value={JSON.stringify(lines)} />
      <div className="card p-6">
        <div className="mb-5 flex flex-wrap items-end gap-4">
          <div><label className="label">Delivery date</label><input type="date" name="issueDate" defaultValue={initial?.issueDate ?? today} className="field" /></div>
          <div><label className="label">Bakery price (% off shop price)</label><input type="number" min={0} max={90} value={discount} onChange={(e) => applyDiscount(Number(e.target.value))} className="field w-40" /></div>
          {previous.length > 0 && (
            <button type="button" onClick={() => setLines(previous)} className="btn-ghost ml-auto"><History className="h-4 w-4" /> Same as last delivery</button>
          )}
        </div>
        <div className="hidden grid-cols-[1fr_100px_140px_120px_40px] gap-3 px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-forest-900/50 md:grid">
          <span>Product</span><span>Qty</span><span>Unit price</span><span className="text-right">Line total</span><span />
        </div>
        <div className="space-y-3">
          {lines.map((l, i) => (
            <div key={i} className="grid grid-cols-2 gap-3 rounded-xl bg-cream-50 p-3 md:grid-cols-[1fr_100px_140px_120px_40px] md:items-center md:bg-transparent md:p-0">
              <div className="col-span-2 md:col-span-1">
                <select value={valueOf(l, i)} onChange={(e) => pick(i, e.target.value)} className="field">
                  <option value="">Select an item</option>
                  {l.name && !l.productId && !items.some((x) => x.name === l.name) && <option value={`n:${l.name}`}>{l.name}</option>}
                  {items.length > 0 && <optgroup label="Bakery items">{items.map((x) => <option key={x.name} value={`n:${x.name}`}>{x.name}</option>)}</optgroup>}
                  <optgroup label="Shop products">{products.map((p) => <option key={p.id} value={`p:${p.id}`}>{p.name}</option>)}</optgroup>
                  <option value="other">Other item (type a name)</option>
                </select>
                {custom[i] && <input autoFocus value={l.name} onChange={(e) => set(i, { name: e.target.value })} placeholder="Item name, e.g. Small Bucket" className="field mt-2" />}
              </div>
              <input type="number" min={1} value={l.quantity} onChange={(e) => set(i, { quantity: Number(e.target.value) })} className="field" aria-label="Quantity" />
              <input type="number" min={0} value={l.unitPrice} onChange={(e) => set(i, { unitPrice: Number(e.target.value) })} className="field" aria-label="Unit price" />
              <div className="text-right text-sm font-medium">{rs((l.quantity || 0) * (l.unitPrice || 0))}</div>
              <button type="button" onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className="grid h-10 w-10 place-items-center rounded-full text-forest-900/40 hover:bg-blush-200 hover:text-rose-700" aria-label="Remove line">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setLines((ls) => [...ls, { productId: "", name: "", quantity: 1, unitPrice: 0 }])} className="mt-4 flex items-center gap-2 text-sm font-medium text-forest-700">
          <Plus className="h-4 w-4" /> Add another product
        </button>
        <div className="mt-6 flex items-baseline justify-end gap-6 border-t border-forest-900/10 pt-5">
          <span className="text-sm text-forest-900/60">{lines.reduce((n, l) => n + (l.quantity || 0), 0)} units</span>
          <span className="font-display text-4xl">{rs(total)}</span>
        </div>
      </div>
      <div className="card p-6"><label className="label">Notes on delivery note</label><textarea name="notes" rows={2} defaultValue={initial?.notes} className="field" placeholder="Optional" /></div>
      <button disabled={!lines.some((l) => l.name && l.quantity > 0)} className="btn-primary px-8 py-4">{initial ? "Save changes" : "Create delivery note"}</button>
    </form>
  );
}
