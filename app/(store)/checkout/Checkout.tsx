"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { rs, todayISO, waLink } from "@/lib/format";
import type { DeliveryArea } from "@/lib/settings";
import ProductImage from "@/components/store/ProductImage";
import { placeOrder } from "./actions";

export default function Checkout({ areas, whatsapp }: { areas: DeliveryArea[]; whatsapp: string }) {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [area, setArea] = useState("");
  const fee = areas.find((a) => a.name === area)?.fee;
  const today = todayISO();

  function submit(fd: FormData) {
    setError("");
    if (fee == null) return setError("Please choose your delivery area.");
    start(async () => {
      const res = await placeOrder({
        items: items.map((i) => ({ id: i.id, qty: i.qty })),
        customerName: String(fd.get("name")), phone: String(fd.get("phone")), address: String(fd.get("address")),
        area, deliveryDate: String(fd.get("date")), cardMessage: String(fd.get("card")),
        notes: String(fd.get("notes")),
      });
      if (!res.ok) return setError(res.error);
      clear();
      router.push(`/order/${res.code}`);
    });
  }

  if (!items.length)
    return (
      <div className="container-x py-32 text-center">
        <h1 className="text-[40px]">Your bag is empty</h1>
        <Link href="/shop" className="btn-primary mt-8 px-8 py-4">Browse the shop</Link>
      </div>
    );

  const h2 = "mb-5 flex items-baseline gap-3 font-display text-[26px]";
  return (
    <section className="container-x pt-10 pb-24 md:pt-14">
      <h1 className="mb-10 text-[40px] md:text-[52px]">Checkout</h1>
      <form action={submit} className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        <div className="space-y-12">
          <div>
            <h2 className={h2}><span className="text-[16px] text-stone-500">01</span>Contact</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required className="field" autoComplete="name" /></div>
              <div><label className="label" htmlFor="phone">Phone (WhatsApp)</label><input id="phone" name="phone" required className="field" placeholder="03xx xxxxxxx" inputMode="tel" autoComplete="tel" /></div>
            </div>
          </div>
          <div>
            <h2 className={h2}><span className="text-[16px] text-stone-500">02</span>Delivery</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="area">Area</label>
                <select id="area" name="area" className="field" value={area} onChange={(e) => setArea(e.target.value)} required>
                  <option value="">Select your area</option>
                  {areas.map((a) => <option key={a.name} value={a.name}>{a.name} — {a.fee ? rs(a.fee) : "Free delivery"}</option>)}
                </select>
                <p className="mt-1.5 text-[12px] text-stone-500">Area not listed? <a href={waLink(whatsapp, "Hi! Do you deliver to ")} target="_blank" rel="noreferrer" className="underline">Message us on WhatsApp</a>.</p>
              </div>
              <div className="sm:col-span-2"><label className="label" htmlFor="address">Delivery address</label><textarea id="address" name="address" required className="field min-h-20" placeholder="House, street, block and landmark. Add the recipient's name and phone if different." /></div>
              <div><label className="label" htmlFor="date">Preferred date (optional)</label><input id="date" type="date" name="date" min={today} className="field" /></div>
              <div><label className="label" htmlFor="card">Card message (optional)</label><input id="card" name="card" className="field" placeholder="Handwritten on our card" /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="notes">Notes (optional)</label><textarea id="notes" name="notes" className="field min-h-20" placeholder="Preferred time, surprise instructions" /></div>
            </div>
            <p className="mt-3 text-[13px] text-stone-500">Delivery time depends on the order. We will confirm it with you on WhatsApp.</p>
          </div>
          <div>
            <h2 className={h2}><span className="text-[16px] text-stone-500">03</span>Payment</h2>
            <div className="border border-forest-900 bg-white p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-4 w-4 place-items-center rounded-full border border-forest-900"><span className="h-2 w-2 rounded-full bg-forest-900" /></span>
                <span className="font-medium">Bank transfer</span>
              </div>
              <p className="mt-1.5 pl-7 text-[14px] text-forest-900/65">Account details are shown after you place the order. Your order is confirmed once we receive the transfer.</p>
            </div>
          </div>
        </div>

        <aside>
          <div className="border border-line bg-white p-6 lg:sticky lg:top-28 md:p-7">
            <h2 className="mb-4 font-display text-[26px]">Order summary</h2>
            <ul className="divide-y divide-line">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 py-3">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-cream-200">
                    <ProductImage image={i.image} type={i.type} name={i.name} />
                  </div>
                  <div className="flex-1 text-[14px]"><div>{i.name}</div><div className="text-stone-500">Qty {i.qty}</div></div>
                  <div className="text-[14px] tabular-nums">{rs(i.price * i.qty)}</div>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-2 border-t border-line pt-4 text-[14px]">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{rs(subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Delivery{area ? ` · ${area}` : ""}</dt><dd className="tabular-nums">{fee == null ? <span className="text-stone-500">Select area</span> : fee ? rs(fee) : "Free"}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-[17px] font-medium"><dt>Total</dt><dd className="tabular-nums">{rs(subtotal + (fee ?? 0))}</dd></div>
            </dl>
            {error && <p className="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-800" role="alert">{error}</p>}
            <button disabled={pending} className="btn-primary mt-6 w-full py-4">
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Place order"}
            </button>
            <p className="mt-3 text-center text-[12px] text-stone-500">Payment by bank transfer. We confirm every order on WhatsApp.</p>
          </div>
        </aside>
      </form>
    </section>
  );
}
