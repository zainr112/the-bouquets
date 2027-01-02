"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { flyToBag } from "@/lib/fly";
import { useCart, type CartItem } from "@/lib/cart";
import { noteFor, rs, CAKE_MESSAGE_MAX, isFavour, qtyRange, fitQty, defaultFavourChoice, FAVOUR_OPTIONS, FAVOUR_LABELS, type FavourChoice } from "@/lib/format";

export default function AddToCart({ product, disabled }: { product: Omit<CartItem, "qty">; disabled?: boolean }) {
  const { add } = useCart();
  const favour = isFavour(product);
  const range = qtyRange(product);
  // Favours go up and down in tens, and the number can also be typed.
  const step = favour ? 10 : 1;
  const [qty, setQty] = useState(range.min);
  const [typed, setTyped] = useState<string | null>(null);
  const [choice, setChoice] = useState<FavourChoice>(() => defaultFavourChoice(product.slug));
  const [added, setAdded] = useState(false);
  const [message, setMessage] = useState("");
  const note = noteFor(product);
  // On phones the Add to bag button scrolls away under the description, so a bar with the price and the button
  // stays at the bottom of the screen whenever the main button is out of sight.
  const main = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const el = main.current;
    if (!el || disabled) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top > 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [disabled]);
  const addNow = () => {
    const n = typed !== null ? fitQty(product, Number(typed)) : qty;
    setQty(n); setTyped(null);
    setAdded(true); setTimeout(() => setAdded(false), 2200);
    // the photo flies into the bag, then the bag opens with it inside
    void flyToBag(document.querySelector("[data-hero-photo]")).then(() => add({ ...product, message: note ? message.trim() : undefined, options: favour ? choice : undefined }, n));
  };
  const bump = (d: number) => { setTyped(null); setQty((q) => fitQty(product, q + d)); };
  return (
    <div className="space-y-4">
      {favour && (Object.keys(FAVOUR_OPTIONS) as (keyof FavourChoice)[]).map((k) => (
        <fieldset key={k}>
          <legend className="label">{FAVOUR_LABELS[k]}</legend>
          <div className="flex flex-wrap gap-2">
            {FAVOUR_OPTIONS[k].map((o) => (
              <button key={o} type="button" aria-pressed={choice[k] === o} onClick={() => setChoice((c) => ({ ...c, [k]: o }))}
                className={`rounded-full border px-4 py-2 text-[13px] transition ${choice[k] === o
                  ? "border-forest-900 bg-forest-900 text-cream-50" : "border-forest-900/15 bg-white hover:border-forest-900/50"}`}>{o}</button>
            ))}
          </div>
        </fieldset>
      ))}
      {note && (
        <div>
          <label htmlFor="personal-message" className="label">{note.label} <span className="font-normal text-stone-500">(optional)</span></label>
          <input id="personal-message" value={message} maxLength={CAKE_MESSAGE_MAX} onChange={(e) => setMessage(e.target.value)}
            placeholder={note.placeholder} className="field" />
          <p className="mt-1.5 flex justify-between gap-3 text-[12px] text-stone-500">
            <span>{note.hint}</span>
            <span className="tabular-nums">{message.length}/{CAKE_MESSAGE_MAX}</span>
          </p>
        </div>
      )}
      <div ref={main} className="flex gap-3">
        <div className="flex items-center rounded-[14px] border border-forest-900/15 bg-white">
          <button className="px-4 py-4 disabled:opacity-30" disabled={qty <= range.min} onClick={() => bump(-step)} aria-label="Decrease quantity"><Minus className="h-3.5 w-3.5" strokeWidth={1.5} /></button>
          {favour
            ? <input aria-label="Quantity" inputMode="numeric" value={typed ?? String(qty)} className="w-12 bg-transparent text-center tabular-nums outline-none"
                onChange={(e) => setTyped(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))}
                onBlur={() => { if (typed !== null) setQty(fitQty(product, Number(typed))); setTyped(null); }} />
            : <span className="w-6 text-center tabular-nums">{qty}</span>}
          <button className="px-4 py-4" onClick={() => bump(step)} aria-label="Increase quantity"><Plus className="h-3.5 w-3.5" strokeWidth={1.5} /></button>
        </div>
        <button
          disabled={disabled}
          onClick={addNow}
          className="btn-primary flex-1 py-4"
        >
          {disabled ? "Sold out" : added ? <><Check className="h-4 w-4" strokeWidth={2} /> Added to bag</> : <>Add to bag <span className="opacity-40">·</span> {rs(product.price * qty)}</>}
        </button>
      </div>
      {favour && (
        <p className="text-[13px] text-stone-500">
          Minimum {range.min} pieces. {qty} × {rs(product.price)} = <span className="text-forest-900">{rs(product.price * qty)}</span>
        </p>
      )}
      {showBar && (
        <div className="fixed inset-x-3 bottom-3 z-30 flex items-center gap-3 rounded-[20px] border border-forest-900/10 bg-cream-50/95 py-2.5 pl-4 pr-2.5 shadow-[0_16px_40px_-12px_rgba(17,26,21,.4)] backdrop-blur-md lg:hidden"
          style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] text-stone-500">{product.name}</div>
            <div className="text-[16px] tabular-nums">{rs(product.price * qty)}</div>
          </div>
          <button onClick={addNow} className="btn-primary shrink-0 px-6 py-3.5">{added ? <><Check className="h-4 w-4" strokeWidth={2} /> Added</> : "Add to bag"}</button>
        </div>
      )}
    </div>
  );
}
