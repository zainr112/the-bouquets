"use client";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useCart, type CartItem } from "@/lib/cart";

export default function AddToCart({ product, disabled }: { product: Omit<CartItem, "qty">; disabled?: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  return (
    <div className="flex gap-3">
      <div className="flex items-center rounded-[3px] border border-forest-900/25">
        <button className="px-4 py-4" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><Minus className="h-3.5 w-3.5" strokeWidth={1.5} /></button>
        <span className="w-6 text-center tabular-nums">{qty}</span>
        <button className="px-4 py-4" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity"><Plus className="h-3.5 w-3.5" strokeWidth={1.5} /></button>
      </div>
      <button
        disabled={disabled}
        onClick={() => { add(product, qty); setAdded(true); setTimeout(() => setAdded(false), 1800); }}
        className="btn-primary flex-1 py-4"
      >
        {disabled ? "Sold out" : added ? "Added to bag" : "Add to bag"}
      </button>
    </div>
  );
}
