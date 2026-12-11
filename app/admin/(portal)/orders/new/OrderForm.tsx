"use client";
import { useState, useTransition } from "react";
import { PenLine, Plus, Search, Trash2 } from "lucide-react";
import { rs, PRODUCT_TYPES, LAHORE_AREAS, noteFor, CAKE_MESSAGE_MAX } from "@/lib/format";
import { createManualOrder, editOrder, previewVoucher } from "@/app/admin/actions";

type Product = { id: string; name: string; price: number; type: string };
type Line = { key: number; productId: string; name: string; quantity: number; price: number; message: string };

let nextKey = 1;
const blank = (): Line => ({ key: nextKey++, productId: "", name: "", quantity: 1, price: 0, message: "" });

export type OrderInitial = {
  id: string; customerName: string; phone: string; address: string; area: string; deliveryDate: string; cardMessage: string; notes: string;
  deliveryFee: number; discount: number; voucherCode: string; paid: boolean; items: { productId: string | null; name: string; quantity: number; price: number; message: string }[];
};

/** Logs a new order, or edits an existing one when `initial` is given. */
export default function OrderForm({ products, defaultFee, initial }: { products: Product[]; defaultFee: number; initial?: OrderInitial }) {
  const [lines, setLines] = useState<Line[]>(() => (initial?.items ?? []).map((i) => ({ key: nextKey++, productId: i.productId ?? "", name: i.name, quantity: i.quantity, price: i.price, message: i.message })));
  const [fee, setFee] = useState(initial?.deliveryFee ?? defaultFee);
  const [area, setArea] = useState(initial?.area ?? "");
  const [q, setQ] = useState("");
  const [discount, setDiscount] = useState(initial?.discount ?? 0);
  const [vcode, setVcode] = useState(initial?.voucherCode ?? "");
  const [vMsg, setVMsg] = useState("");
  const [checking, startCheck] = useTransition();

  const set = (key: number, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const addProduct = (p: Product) =>
    setLines((ls) => {
      const hit = ls.find((l) => l.productId === p.id);
      if (hit) return ls.map((l) => (l === hit ? { ...l, quantity: l.quantity + 1 } : l));
      return [...ls, { key: nextKey++, productId: p.id, name: p.name, quantity: 1, price: p.price, message: "" }];
    });

  const subtotal = lines.reduce((n, l) => n + (l.quantity || 0) * (l.price || 0), 0);
  const total = Math.max(0, subtotal - (discount || 0)) + (fee || 0);
  const apply = () => startCheck(async () => {
    const r = await previewVoucher(vcode, subtotal);
    if (r.ok) { setVcode(r.code); setDiscount(r.discount); setVMsg(r.label); } else setVMsg(r.error);
  });
  const valid = lines.some((l) => l.name.trim() && l.quantity > 0);
  const shown = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  const types = Object.keys(PRODUCT_TYPES).filter((t) => shown.some((p) => p.type === t));

  return (
    <form action={initial ? editOrder : createManualOrder} className="grid max-w-5xl gap-6 lg:grid-cols-[1fr_320px]">
      <input type="hidden" name="lines" value={JSON.stringify(lines.map(({ productId, name, quantity, price, message }) => ({ productId, name, quantity, price, message })))} />
      <input type="hidden" name="deliveryFee" value={fee} />
      <input type="hidden" name="discount" value={discount || 0} />
      <input type="hidden" name="voucherCode" value={vcode} />
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <div className="space-y-6">
        {/* Items */}
        <div className="card p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl">What did they order?</h2>
            <button type="button" onClick={() => setLines((ls) => [...ls, blank()])} className="btn-ghost py-2 text-[13px]">
              <PenLine className="h-4 w-4" /> Add custom item
            </button>
          </div>

          {lines.length === 0 ? (
            <p className="rounded-xl border border-dashed border-forest-900/15 px-4 py-6 text-center text-sm text-forest-900/55">
              Tap a saved product below, or add a custom item.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="hidden grid-cols-[1fr_80px_120px_110px_40px] gap-3 px-1 text-[11px] font-semibold uppercase tracking-wider text-forest-900/50 md:grid">
                <span>Item</span><span>Qty</span><span>Price</span><span className="text-right">Amount</span><span />
              </div>
              {lines.map((l) => (
                <div key={l.key} className="grid grid-cols-2 gap-3 rounded-xl bg-cream-50 p-3 md:grid-cols-[1fr_80px_120px_110px_40px] md:items-center md:bg-transparent md:p-0">
                  <div className="col-span-2 md:col-span-1">
                    <input value={l.name} onChange={(e) => set(l.key, { name: e.target.value })} placeholder="e.g. Custom money bouquet" className="field" aria-label="Item name" />
                    {l.productId && <div className="mt-1 px-1 text-[11px] text-forest-900/45">Saved product</div>}
                    {(() => {
                      const note = noteFor({ name: l.name, type: products.find((p) => p.id === l.productId)?.type });
                      return note && (
                        <input value={l.message} maxLength={CAKE_MESSAGE_MAX} onChange={(e) => set(l.key, { message: e.target.value })} placeholder={`${note.label} (optional)`} className="field mt-2 py-2" aria-label={note.label} />
                      );
                    })()}
                  </div>
                  <input type="number" min={1} value={l.quantity} onChange={(e) => set(l.key, { quantity: Number(e.target.value) })} className="field" aria-label="Quantity" />
                  <input type="number" min={0} value={l.price} onChange={(e) => set(l.key, { price: Number(e.target.value) })} className="field" aria-label="Price" />
                  <div className="text-right text-sm font-medium">{rs((l.quantity || 0) * (l.price || 0))}</div>
                  <button type="button" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))} className="grid h-10 w-10 place-items-center rounded-full text-forest-900/40 hover:bg-blush-200 hover:text-rose-700" aria-label="Remove item">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Saved products */}
        <div className="card p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl">Saved products</h2>
            <label className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-forest-900/35" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="field w-52 py-2 pl-9" />
            </label>
          </div>
          {types.length === 0 && <p className="text-sm text-forest-900/55">No products match.</p>}
          <div className="space-y-5">
            {types.map((t) => (
              <div key={t}>
                <div className="eyebrow mb-2 text-forest-900/45">{PRODUCT_TYPES[t]}</div>
                <div className="flex flex-wrap gap-2">
                  {shown.filter((p) => p.type === t).map((p) => {
                    const n = lines.find((l) => l.productId === p.id)?.quantity;
                    return (
                      <button key={p.id} type="button" onClick={() => addProduct(p)}
                        className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] transition ${n ? "border-forest-800 bg-forest-800 text-cream-100" : "border-forest-900/15 bg-white hover:border-forest-900/40"}`}>
                        {n ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-cream-100 px-1 text-[11px] font-semibold text-forest-900">{n}</span> : <Plus className="h-3.5 w-3.5" />}
                        {p.name}
                        <span className={n ? "text-cream-100/70" : "text-forest-900/45"}>{rs(p.price)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Customer */}
        <div className="card grid gap-4 p-6 sm:grid-cols-2">
          <h2 className="font-display text-2xl sm:col-span-2">Customer &amp; delivery</h2>
          <div><label className="label">Customer name *</label><input name="customerName" required defaultValue={initial?.customerName} className="field" /></div>
          <div><label className="label">Phone *</label><input name="phone" required defaultValue={initial?.phone} className="field" /></div>
          <div className="sm:col-span-2"><label className="label">Address</label><textarea name="address" defaultValue={initial?.address} className="field" rows={2} /></div>
          <div>
            <label className="label">Area</label>
            <select name="area" className="field" value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="">Not set</option>
              {LAHORE_AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
              {area && !LAHORE_AREAS.includes(area) && <option value={area}>{area}</option>}
            </select>
          </div>
          <div><label className="label">Delivery date</label><input type="date" name="deliveryDate" defaultValue={initial?.deliveryDate} className="field" /></div>
          {!initial && <div><label className="label">Came from</label><select name="source" className="field"><option>Instagram</option><option>WhatsApp</option><option>Phone call</option><option>Walk-in</option></select></div>}
          <div><label className="label">Card message</label><input name="cardMessage" defaultValue={initial?.cardMessage} className="field" /></div>
          <div className="sm:col-span-2"><label className="label">Notes</label><textarea name="notes" defaultValue={initial?.notes} className="field" rows={2} /></div>
        </div>
      </div>

      {/* Summary */}
      <div className="card h-fit space-y-4 p-6 lg:sticky lg:top-6">
        <h2 className="font-display text-2xl">Summary</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-forest-900/60">{lines.reduce((n, l) => n + (l.quantity || 0), 0)} items</span><span>{rs(subtotal)}</span></div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-forest-900/60">Delivery</span>
            <input type="number" min={0} value={fee} onChange={(e) => setFee(Number(e.target.value))} className="field w-28 py-1.5 text-right" aria-label="Delivery fee" />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-forest-900/60">Discount</span>
            <input type="number" min={0} value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="field w-28 py-1.5 text-right" aria-label="Discount" />
          </div>
          <div className="flex gap-2">
            <input value={vcode} onChange={(e) => { setVcode(e.target.value.toUpperCase()); setVMsg(""); }} placeholder="Voucher code" className="field min-w-0 flex-1 py-1.5 uppercase" aria-label="Voucher code" />
            <button type="button" onClick={apply} disabled={!vcode.trim() || checking} className="btn bg-white px-3 py-1.5 text-sm">Apply</button>
          </div>
          {vMsg && <p className="text-xs text-forest-900/60">{vMsg}</p>}
          <div className="flex items-baseline justify-between border-t border-forest-900/10 pt-3"><span>Total</span><span className="font-display text-3xl">{rs(total)}</span></div>
        </div>
        <p className="text-[13px] text-forest-900/60">Payment: bank transfer</p>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="paid" defaultChecked={initial?.paid} className="h-4 w-4 accent-forest-800" /> Transfer already received</label>
        <button disabled={!valid} className="btn-primary w-full py-3.5">{initial ? "Save changes" : <>Save order &amp; make invoice</>}</button>
      </div>
    </form>
  );
}
