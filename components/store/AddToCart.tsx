"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Minus, Plus } from "lucide-react";
import { useCart, type CartItem } from "@/lib/cart";

export default function AddToCart({ product, disabled }: { product: Omit<CartItem, "qty">; disabled?: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  return (
    <div className="flex gap-3">
      <div className="flex items-center rounded-full border border-forest-900/20">
        <button className="p-4" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Less"><Minus className="h-3.5 w-3.5" /></button>
        <span className="w-6 text-center">{qty}</span>
        <button className="p-4" onClick={() => setQty((q) => q + 1)} aria-label="More"><Plus className="h-3.5 w-3.5" /></button>
      </div>
      <button
        disabled={disabled}
        onClick={() => { add(product, qty); setAdded(true); setTimeout(() => setAdded(false), 1800); }}
        className="btn-primary relative flex-1 overflow-hidden py-4 text-[15px]"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={added ? "a" : "b"} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} className="flex items-center gap-2">
            {disabled ? "Sold out" : added ? <><Check className="h-4 w-4" /> Added to basket</> : "Add to basket"}
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  );
}
