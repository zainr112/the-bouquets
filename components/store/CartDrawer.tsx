"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Lock, Minus, Plus, ShoppingBag, Truck, X } from "lucide-react";
import { lineKey, useCart } from "@/lib/cart";
import { rs, noteTag, isFavour, favourChoiceText, qtyRange, waLink } from "@/lib/format";
import ProductImage from "./ProductImage";
import { BouquetMark } from "./BouquetLoader";

export type AddOn = { id: string; slug: string; name: string; price: number; image: string | null; type: string };

/** `pay` lists the ways to pay and `promise` the same-day cutoff, both from Settings (see lib/order-options.ts).
 *  `addOns` are small things to send along (cakes, boxes), offered under the bag's items. */
export default function CartDrawer({ fee, pay = "", promise = "", addOns = [], whatsapp = "" }: { fee: number; pay?: string; promise?: string; addOns?: AddOn[]; whatsapp?: string }) {
  const { items, open, setOpen, setQty, remove, subtotal, count, add } = useCart();
  const path = usePathname();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, setOpen]);

  const inBag = new Set(items.map((i) => i.id));
  const offer = addOns.filter((a) => !inBag.has(a.id)).slice(0, 3);
  const waText = `Hi The Bouquets! I'd like to order:\n${items.map((i) => `• ${i.qty} × ${i.name}${i.options ? ` (${favourChoiceText(i.options)})` : ""} — ${rs(i.qty * i.price)}`).join("\n")}\nSubtotal ${rs(subtotal)} + delivery.`;
  // The floating bag: on the shop's pages while something is in the bag (not on the home page or at checkout).
  const pill = count > 0 && !open && path !== "/" && !path.startsWith("/checkout") && !path.startsWith("/order");

  return (
    <>
      {pill && (
        <button data-bag onClick={() => setOpen(true)}
          className={`fixed bottom-5 left-1/2 z-30 -translate-x-1/2 items-center gap-2.5 rounded-full bg-forest-900 px-5 py-3 text-[12px] uppercase tracking-[0.14em] text-cream-50 shadow-[0_14px_30px_-8px_rgba(17,26,21,.55)] transition hover:bg-forest-700 active:scale-95 ${path.startsWith("/product/") ? "hidden lg:flex" : "flex"}`}
          style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
          <ShoppingBag className="h-4 w-4" strokeWidth={1.6} /> Bag · {count} · {rs(subtotal)}
        </button>
      )}
      <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div className={`absolute inset-0 bg-forest-950/45 backdrop-blur-[2px] transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <aside
          role="dialog" aria-label="Shopping bag"
          className={`absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col bg-cream-50 transition-[transform,visibility] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${open ? "visible translate-x-0 shadow-[-20px_0_60px_rgba(0,0,0,.2)]" : "invisible translate-x-full"}`}
        >
          <div className="flex items-center justify-between px-6 pt-6 pb-3 md:px-7">
            <h2 className="text-[30px] md:text-[34px]">Your bag {count > 0 && <span className="text-[17px] text-stone-500">({count})</span>}</h2>
            <button onClick={() => setOpen(false)} aria-label="Close" className="-mr-2 grid h-10 w-10 place-items-center rounded-full transition hover:bg-forest-900/5"><X className="h-5 w-5" strokeWidth={1.4} /></button>
          </div>
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
              <BouquetMark className="h-24 w-20" />
              <div>
                <p className="font-script text-[30px] leading-none text-rose-700">nothing here yet</p>
                <p className="mt-2 text-forest-900/60">Your bag is empty. Let&rsquo;s find something lovely.</p>
              </div>
              <Link href="/shop" onClick={() => setOpen(false)} className="btn-primary px-8 py-4">Shop now</Link>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto px-6 pb-6 md:px-7">
                <div className="rounded-2xl bg-white px-4 py-3.5 text-[13px]">
                  <div className="flex items-center gap-2.5"><Truck className="h-4 w-4 shrink-0 text-gold-500" strokeWidth={1.6} /><span>Delivered anywhere in Lahore for <b className="font-medium">{rs(fee)}</b>, held upright and handled with care.</span></div>
                  {promise && <div className="mt-1.5 pl-[26px] text-[12px] text-forest-600">{promise}</div>}
                </div>
                <ul className="mt-5 space-y-4">
                  {items.map((i) => (
                    <li key={lineKey(i)} className="flex gap-4">
                      <Link href={`/product/${i.slug}`} onClick={() => setOpen(false)} className="h-[112px] w-[92px] shrink-0 overflow-hidden rounded-xl bg-cream-200">
                        <ProductImage image={i.image} type={i.type} name={i.name} sizes="100px" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <Link href={`/product/${i.slug}`} onClick={() => setOpen(false)} className="font-display text-[20px] leading-tight">{i.name}</Link>
                          <button onClick={() => remove(lineKey(i))} className="shrink-0 pt-1 text-[12px] text-stone-500 underline underline-offset-2 hover:text-forest-900">Remove</button>
                        </div>
                        <span className="mt-0.5 text-[13px] text-stone-500">{rs(i.price)}{isFavour(i) && " each"}</span>
                        {i.options && <span className="mt-0.5 text-[12.5px] text-forest-900/70">{favourChoiceText(i.options)}</span>}
                        {i.message && <span className="mt-0.5 text-[12.5px] italic text-rose-700">{noteTag(i)}: &ldquo;{i.message}&rdquo;</span>}
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center rounded-full border border-forest-900/15 bg-white">
                            <button className="grid h-9 w-9 place-items-center disabled:opacity-30" disabled={i.qty <= qtyRange(i).min} onClick={() => setQty(lineKey(i), i.qty - 1)} aria-label="Decrease quantity"><Minus className="h-3 w-3" /></button>
                            <span className="min-w-6 text-center text-sm tabular-nums">{i.qty}</span>
                            <button className="grid h-9 w-9 place-items-center" onClick={() => setQty(lineKey(i), i.qty + 1)} aria-label="Increase quantity"><Plus className="h-3 w-3" /></button>
                          </div>
                          <span className="font-display text-[19px]">{rs(i.qty * i.price)}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                {offer.length > 0 && (
                  <div className="mt-8">
                    <h3 className="text-[21px]">Make it a <em className="text-wine-800">complete</em> gift</h3>
                    <p className="text-[12.5px] text-stone-500">Delivered together, in the same trip</p>
                    <div className="mt-3 grid grid-cols-3 gap-3">
                      {offer.map((a) => (
                        <div key={a.id} className="min-w-0">
                          <div className="relative aspect-square overflow-hidden rounded-xl bg-cream-200">
                            <Link href={`/product/${a.slug}`} onClick={() => setOpen(false)} className="block h-full w-full"><ProductImage image={a.image} type={a.type} name={a.name} sizes="140px" /></Link>
                            <button onClick={() => add(a)} aria-label={`Add ${a.name} to bag`} className="absolute bottom-1.5 right-1.5 grid h-8 w-8 place-items-center rounded-full bg-forest-900 text-cream-50 shadow-md transition active:scale-90"><Plus className="h-4 w-4" strokeWidth={2} /></button>
                          </div>
                          <div className="mt-1.5 truncate font-display text-[15px] leading-tight">{a.name}</div>
                          <div className="text-[12px] text-stone-500">{rs(a.price)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="border-t border-line bg-cream-50 px-6 pt-4 pb-6 md:px-7" style={{ paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom))" }}>
                <div className="flex items-baseline justify-between"><span className="text-[14px] text-stone-500">Subtotal · delivery added at checkout</span><span className="font-display text-[24px]">{rs(subtotal)}</span></div>
                {pay && <p className="mt-0.5 text-[12px] text-stone-500">{pay}</p>}
                <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary mt-4 w-full py-4"><Lock className="h-3.5 w-3.5" strokeWidth={2} /> Checkout · {rs(subtotal)}</Link>
                {whatsapp && <p className="mt-3 text-center text-[12.5px] text-stone-500">or <a href={waLink(whatsapp, waText)} target="_blank" rel="noreferrer" className="text-forest-900 underline underline-offset-2">order on WhatsApp</a> in one tap</p>}
              </div>
            </>
          )}
        </aside>
      </div>
    </>
  );
}
