"use client";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useCart, type CartItem } from "@/lib/cart";
import { isCake, CAKE_MESSAGE_MAX } from "@/lib/format";

export default function AddToCart({ product, disabled }: { product: Omit<CartItem, "qty">; disabled?: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [message, setMessage] = useState("");
  const cake = isCake(product);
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
      <div className="flex gap-3">
        <div className="flex items-center rounded-[3px] border border-forest-900/25">
          <button className="px-4 py-4" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><Minus className="h-3.5 w-3.5" strokeWidth={1.5} /></button>
          <span className="w-6 text-center tabular-nums">{qty}</span>
          <button className="px-4 py-4" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity"><Plus className="h-3.5 w-3.5" strokeWidth={1.5} /></button>
        </div>
        <button
          disabled={disabled}
          onClick={() => { add({ ...product, message: cake ? message.trim() : undefined }, qty); setAdded(true); setTimeout(() => setAdded(false), 1800); }}
          className="btn-primary flex-1 py-4"
        >
          {disabled ? "Sold out" : added ? "Added to bag" : "Add to bag"}
        </button>
      </div>
    </div>
  );
}
