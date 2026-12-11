"use client";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useCart, type CartItem } from "@/lib/cart";
import { isCake, rs, CAKE_MESSAGE_MAX } from "@/lib/format";

export default function AddToCart({ product, disabled }: { product: Omit<CartItem, "qty">; disabled?: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [message, setMessage] = useState("");
  const cake = isCake(product);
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
  const addNow = () => { add({ ...product, message: cake ? message.trim() : undefined }, qty); setAdded(true); setTimeout(() => setAdded(false), 1800); };
  return (
    <div className="space-y-4">
      {cake && (
        <div>
          <label htmlFor="cake-message" className="label">Message on the cake <span className="font-normal text-stone-500">(optional)</span></label>
          <input id="cake-message" value={message} maxLength={CAKE_MESSAGE_MAX} onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g. Happy Birthday Ayesha" className="field" />
          <p className="mt-1.5 flex justify-between text-[12px] text-stone-500">
            <span>Piped by hand on top. You can change it at checkout.</span>
            <span className="tabular-nums">{message.length}/{CAKE_MESSAGE_MAX}</span>
          </p>
        </div>
      )}
      <div ref={main} className="flex gap-3">
        <div className="flex items-center rounded-[3px] border border-forest-900/25">
          <button className="px-4 py-4" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><Minus className="h-3.5 w-3.5" strokeWidth={1.5} /></button>
          <span className="w-6 text-center tabular-nums">{qty}</span>
          <button className="px-4 py-4" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity"><Plus className="h-3.5 w-3.5" strokeWidth={1.5} /></button>
        </div>
        <button
          disabled={disabled}
          onClick={addNow}
          className="btn-primary flex-1 py-4"
        >
          {disabled ? "Sold out" : added ? "Added to bag" : "Add to bag"}
        </button>
      </div>
      {showBar && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-cream-50/95 px-4 pt-3 backdrop-blur lg:hidden"
          style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] text-stone-500">{product.name}</div>
            <div className="text-[16px] tabular-nums">{rs(product.price * qty)}</div>
          </div>
          <button onClick={addNow} className="btn-primary shrink-0 px-6 py-3">{added ? "Added to bag" : "Add to bag"}</button>
        </div>
      )}
    </div>
  );
}
