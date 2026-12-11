"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, X } from "lucide-react";
import { lineKey, useCart } from "@/lib/cart";
import { rs, noteTag, isFavour, favourChoiceText, qtyRange } from "@/lib/format";
import ProductImage from "./ProductImage";
import { BouquetMark } from "./BouquetLoader";

/** `pay` lists the ways to pay and `promise` the same-day cutoff, both from Settings (see lib/order-options.ts). */
export default function CartDrawer({ fee, pay = "", promise = "" }: { fee: number; pay?: string; promise?: string }) {
  const { items, open, setOpen, setQty, remove, subtotal } = useCart();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, setOpen]);

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-black/30 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
      <aside
        role="dialog" aria-label="Shopping bag"
        className={`absolute inset-y-0 right-0 flex w-full max-w-[420px] flex-col bg-cream-50 transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex h-[68px] items-center justify-between border-b border-line px-6">
          <h2 className="text-[26px]">Your bag</h2>
          <button onClick={() => setOpen(false)} aria-label="Close" className="-mr-2 p-2"><X className="h-5 w-5" strokeWidth={1.4} /></button>
        </div>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <BouquetMark className="h-24 w-20" />
            <div>
              <p className="font-script text-[30px] leading-none text-rose-700">nothing here yet</p>
              <p className="mt-2 text-forest-900/60">Your bag is empty. Let&rsquo;s find something lovely.</p>
            </div>
            <Link href="/shop" onClick={() => setOpen(false)} className="btn-primary">Shop now</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {items.map((i) => (
                <li key={lineKey(i)} className="flex gap-4 py-5">
                  <div className="h-[104px] w-[84px] shrink-0 overflow-hidden bg-cream-200">
                    <ProductImage image={i.image} type={i.type} name={i.name} />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <Link href={`/product/${i.slug}`} onClick={() => setOpen(false)} className="font-display text-[19px] leading-tight">{i.name}</Link>
                      <button onClick={() => remove(lineKey(i))} className="shrink-0 text-[12px] text-stone-500 underline underline-offset-2 hover:text-forest-900">Remove</button>
                    </div>
                    <span className="mt-1 text-[14px] text-stone-500">{rs(i.price)}{isFavour(i) && " each"}</span>
                    {i.options && <span className="mt-1 text-[13px] text-forest-900/70">{favourChoiceText(i.options)}</span>}
                    {i.message && <span className="mt-1 text-[13px] italic text-rose-700">{noteTag(i)}: &ldquo;{i.message}&rdquo;</span>}
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border border-forest-900/20">
                        <button className="grid h-9 w-9 place-items-center disabled:opacity-30" disabled={i.qty <= qtyRange(i).min} onClick={() => setQty(lineKey(i), i.qty - 1)} aria-label="Decrease quantity"><Minus className="h-3 w-3" /></button>
                        <span className="min-w-7 px-1 text-center text-sm tabular-nums">{i.qty}</span>
                        <button className="grid h-9 w-9 place-items-center" onClick={() => setQty(lineKey(i), i.qty + 1)} aria-label="Increase quantity"><Plus className="h-3 w-3" /></button>
                      </div>
                      <span className="text-[15px]">{rs(i.qty * i.price)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-6 py-6">
              <div className="flex justify-between text-[15px]"><span>Subtotal</span><span>{rs(subtotal)}</span></div>
              <p className="mt-1 mb-5 text-[13px] text-stone-500">Delivery is {rs(fee)} anywhere in Lahore, carried with extreme care. Added at checkout.{promise && <> {promise}</>}{pay && <> {pay}</>}</p>
              <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary w-full py-4">Checkout</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
