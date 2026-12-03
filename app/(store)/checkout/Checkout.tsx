"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { motion } from "motion/react";
import { Loader2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { rs, LAHORE_AREAS, todayISO } from "@/lib/format";
import ProductImage from "@/components/store/ProductImage";
import { placeOrder } from "./actions";

export default function Checkout({ deliveryFee, freeOver }: { deliveryFee: number; freeOver: number }) {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [pay, setPay] = useState<"COD" | "BANK">("COD");
  const fee = freeOver && subtotal >= freeOver ? 0 : deliveryFee;
  const today = todayISO();

  function submit(fd: FormData) {
    setError("");
    start(async () => {
      const res = await placeOrder({
        items: items.map((i) => ({ id: i.id, qty: i.qty })),
        customerName: String(fd.get("name")), phone: String(fd.get("phone")), address: String(fd.get("address")),
        area: String(fd.get("area")), deliveryDate: String(fd.get("date")), cardMessage: String(fd.get("card")),
        notes: String(fd.get("notes")), paymentMethod: pay,
      });
      if (!res.ok) return setError(res.error);
      clear();
      router.push(`/order/${res.code}`);
    });
  }

  if (!items.length)
    return (
      <div className="mx-auto max-w-xl px-5 py-40 text-center">
        <h1 className="text-5xl">Your basket is empty</h1>
        <Link href="/shop" className="btn-primary mt-8">Browse the shop</Link>
      </div>
    );

  return (
    <section className="mx-auto max-w-7xl px-5 pt-14 pb-28 md:px-8">
      <h1 className="mb-12 text-5xl md:text-6xl">Checkout</h1>
      <form action={submit} className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-10">
          <div>
            <h2 className="mb-5 text-3xl">Your details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Full name *</label><input name="name" required className="field" autoComplete="name" /></div>
              <div><label className="label">Phone (WhatsApp) *</label><input name="phone" required className="field" placeholder="03xx xxxxxxx" inputMode="tel" autoComplete="tel" /></div>
            </div>
          </div>
          <div>
            <h2 className="mb-1 text-3xl">Delivery</h2>
            <p className="mb-5 text-sm text-forest-900/55">Lahore only.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="label">Recipient&rsquo;s address *</label><textarea name="address" required className="field min-h-20" placeholder="House, street, block, landmark — and recipient's name/phone if different" /></div>
              <div>
                <label className="label">Area</label>
                <select name="area" className="field" defaultValue=""><option value="">Select area</option>{LAHORE_AREAS.map((a) => <option key={a}>{a}</option>)}</select>
              </div>
              <div><label className="label">Delivery date</label><input type="date" name="date" min={today} className="field" /></div>
              <div className="sm:col-span-2"><label className="label">Card message (free)</label><input name="card" className="field" placeholder="Written by hand on our card" /></div>
              <div className="sm:col-span-2"><label className="label">Notes</label><textarea name="notes" className="field min-h-20" placeholder="Delivery time, surprise instructions…" /></div>
            </div>
          </div>
          <div>
            <h2 className="mb-5 text-3xl">Payment</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {([["COD", "Cash on delivery", "Pay the rider when it arrives."], ["BANK", "Bank transfer", "We'll share account details after you order."]] as const).map(([k, t, d]) => (
                <button type="button" key={k} onClick={() => setPay(k)}
                  className={`rounded-2xl border p-5 text-left transition ${pay === k ? "border-forest-800 bg-forest-800/5 ring-1 ring-forest-800" : "border-forest-900/15 bg-cream-50"}`}>
                  <div className="flex items-center gap-3">
                    <span className={`grid h-4 w-4 place-items-center rounded-full border ${pay === k ? "border-forest-800" : "border-forest-900/30"}`}>
                      {pay === k && <motion.span layoutId="dot" className="h-2 w-2 rounded-full bg-forest-800" />}
                    </span>
                    <span className="font-medium">{t}</span>
                  </div>
                  <p className="mt-1 pl-7 text-sm text-forest-900/55">{d}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside>
          <div className="sticky top-24 rounded-[28px] bg-cream-50 p-7">
            <h2 className="mb-5 text-3xl">Order summary</h2>
            <ul className="divide-y divide-forest-900/10">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 py-3">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg">
                    <ProductImage image={i.image} type={i.type} name={i.name} />
                  </div>
                  <div className="flex-1 text-sm"><div className="font-medium">{i.name}</div><div className="text-forest-900/50">× {i.qty}</div></div>
                  <div className="text-sm">{rs(i.price * i.qty)}</div>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 border-t border-forest-900/10 pt-4 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{rs(subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Delivery (Lahore)</dt><dd>{fee ? rs(fee) : "Free"}</dd></div>
              {freeOver > 0 && fee > 0 && <p className="text-xs text-forest-900/50">Free delivery on orders over {rs(freeOver)}.</p>}
              <div className="flex justify-between border-t border-forest-900/10 pt-3 text-lg font-medium"><dt>Total</dt><dd>{rs(subtotal + fee)}</dd></div>
            </dl>
            {error && <p className="mt-4 rounded-xl bg-blush-200 px-4 py-3 text-sm text-rose-700">{error}</p>}
            <button disabled={pending} className="btn-primary mt-6 w-full py-4 text-[15px]">
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Place order"}
            </button>
            <p className="mt-3 text-center text-xs text-forest-900/50">We&rsquo;ll confirm your order on WhatsApp.</p>
          </div>
        </aside>
      </form>
    </section>
  );
}
