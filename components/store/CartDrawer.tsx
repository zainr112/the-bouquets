"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { rs } from "@/lib/format";
import ProductImage from "./ProductImage";

export default function CartDrawer() {
  const { items, open, setOpen, setQty, subtotal } = useCart();
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-50 bg-forest-950/40 backdrop-blur-[2px]" onClick={() => setOpen(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-cream-50 shadow-2xl"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <div className="flex items-center justify-between border-b border-forest-900/10 px-6 py-5">
              <h2 className="text-2xl">Your basket</h2>
              <button onClick={() => setOpen(false)} aria-label="Close"><X className="h-5 w-5" strokeWidth={1.5} /></button>
            </div>
            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <p className="font-display text-3xl italic text-forest-900/70">It&rsquo;s a little empty in here.</p>
                <Link href="/shop" onClick={() => setOpen(false)} className="btn-primary">Browse the shop</Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-forest-900/10 overflow-y-auto px-6">
                  {items.map((i) => (
                    <motion.li layout key={i.id} className="flex gap-4 py-5">
                      <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg">
                        <ProductImage image={i.image} type={i.type} name={i.name} />
                      </div>
                      <div className="flex flex-1 flex-col">
                        <Link href={`/product/${i.slug}`} onClick={() => setOpen(false)} className="font-display text-lg leading-tight">{i.name}</Link>
                        <span className="mt-1 text-sm text-forest-900/60">{rs(i.price)}</span>
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-forest-900/15">
                            <button className="p-2" onClick={() => setQty(i.id, i.qty - 1)} aria-label="Less"><Minus className="h-3 w-3" /></button>
                            <span className="w-6 text-center text-sm">{i.qty}</span>
                            <button className="p-2" onClick={() => setQty(i.id, i.qty + 1)} aria-label="More"><Plus className="h-3 w-3" /></button>
                          </div>
                          <span className="text-sm font-medium">{rs(i.qty * i.price)}</span>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </ul>
                <div className="border-t border-forest-900/10 px-6 py-6">
                  <div className="mb-1 flex justify-between text-sm"><span>Subtotal</span><span className="font-medium">{rs(subtotal)}</span></div>
                  <p className="mb-5 text-xs text-forest-900/50">Delivery across Lahore calculated at checkout.</p>
                  <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary w-full py-4">Checkout</Link>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
