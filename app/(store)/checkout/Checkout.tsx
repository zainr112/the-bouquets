"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Check, Loader2, Lock, Tag, X } from "lucide-react";
import { lineKey, useCart } from "@/lib/cart";
import { rs, LAHORE_AREAS, noteFor, CAKE_MESSAGE_MAX, favourChoiceText } from "@/lib/format";
import { DELIVERY_WINDOWS, PAY_LABEL, methodsFor, type PayMethod, type PayOptions } from "@/lib/order-options";
import { Bloom } from "@/components/store/Doodles";
import ProductImage from "@/components/store/ProductImage";
import GiftCard, { CARD_MAX } from "@/components/shared/GiftCard";
import { placeOrder, checkVoucher } from "./actions";

export default function Checkout({ fee, note, pay, earliest, promise }: { fee: number; note: string; pay: PayOptions; earliest: string; promise: string }) {
  const { items, subtotal, clear, setMessage } = useCart();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [area, setArea] = useState("");
  const [win, setWin] = useState("");
  // the progress bar at the top: which parts of the form are filled in
  const [done, setDone] = useState({ contact: false, delivery: false });
  const track = (f: HTMLFormElement) => {
    const v = (n: string) => String(new FormData(f).get(n) ?? "").trim();
    setDone({ contact: !!(v("name") && v("phone")), delivery: !!(v("area") && v("address") && v("date") && v("window")) });
  };
  const [secret, setSecret] = useState(false);
  const [card, setCard] = useState("");
  const [method, setMethod] = useState<PayMethod>("BANK");
  const [code, setCode] = useState("");
  const [voucher, setVoucher] = useState<{ code: string; discount: number; label: string } | null>(null);
  const [vError, setVError] = useState("");
  const [checking, startCheck] = useTransition();
  const linesSig = items.map((i) => `${i.id}:${i.qty}`).join(",");
  const [appliedFor, setAppliedFor] = useState("");
  // If the bag changes after a code is applied, work the discount out again.
  useEffect(() => {
    if (voucher && appliedFor !== linesSig) applyVoucher(voucher.code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linesSig]);
  const discount = voucher?.discount ?? 0;

  function applyVoucher(c = code) {
    setVError("");
    if (!c.trim()) return;
    startCheck(async () => {
      const r = await checkVoucher(c, items.map((i) => ({ id: i.id, qty: i.qty })));
      if (r.ok) { setVoucher({ code: r.code, discount: r.discount, label: r.label }); setAppliedFor(linesSig); setCode(""); }
      else { setVoucher(null); setVError(r.error); }
    });
  }
  const total = subtotal - discount + fee;
  const methods = methodsFor(pay, total);
  // If the total grows past the cash on delivery limit, fall back to bank transfer.
  const chosen: PayMethod = methods.includes(method) ? method : "BANK";
  const payHelp: Record<PayMethod, string> = {
    BANK: "Account details are shown after you place the order. Your order is confirmed once we receive the transfer.",
    JAZZCASH: "The JazzCash number is shown after you place the order. Your order is confirmed once we receive the payment.",
    EASYPAISA: "The Easypaisa number is shown after you place the order. Your order is confirmed once we receive the payment.",
    COD: "Pay in cash when your order arrives. We confirm the order with you on WhatsApp first.",
  };

  function submit(fd: FormData) {
    setError("");
    start(async () => {
      const res = await placeOrder({
        items: items.map((i) => ({ id: i.id, qty: i.qty, message: i.message ?? "", options: i.options })),
        customerName: String(fd.get("name")), phone: String(fd.get("phone")), address: String(fd.get("address")),
        area, deliveryDate: String(fd.get("date")), deliveryWindow: String(fd.get("window") ?? ""), cardMessage: String(fd.get("card")),
        notes: String(fd.get("notes")), voucher: voucher?.code ?? "", secretSender: secret, paymentMethod: chosen,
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

  const h2 = "mb-5 flex items-center gap-3 font-display text-[26px] md:text-[28px]";
  const num = (ok: boolean, n: string) => <span className={`grid h-7 w-7 place-items-center rounded-full text-[12px] font-sans transition ${ok ? "bg-forest-700 text-cream-50" : "border border-forest-900/20 text-forest-900/60"}`}>{ok ? <Check className="h-3.5 w-3.5" strokeWidth={2.4} /> : n}</span>;
  const steps: [string, boolean][] = [["Contact", done.contact], ["Delivery", done.delivery], ["Payment", done.contact && done.delivery]];
  const box = "rounded-[22px] bg-white p-5 md:p-7";
  return (
    <section className="container-x pt-8 pb-24 md:pt-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
        <h1 className="text-[40px] md:text-[52px]">Checkout</h1>
        <span className="flex items-center gap-1.5 pb-2 text-[12.5px] text-stone-500"><Lock className="h-3.5 w-3.5" strokeWidth={1.8} /> Secure checkout · confirmed on WhatsApp</span>
      </div>
      <div className="sticky top-[68px] z-10 -mx-5 mb-8 bg-cream-100/90 px-5 py-3 backdrop-blur-md md:top-[84px] md:-mx-10 md:px-10 lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none">
        <ol className="grid grid-cols-3 gap-2 lg:max-w-[calc(56.5%-2rem)]">
          {steps.map(([t, ok], i) => {
            const current = !ok && steps.slice(0, i).every(([, d]) => d);
            return (
              <li key={t}>
                <div className="h-[3px] overflow-hidden rounded-full bg-forest-900/10"><div className={`h-full rounded-full transition-all duration-700 ${ok ? "w-full bg-forest-700" : current ? "w-1/3 bg-gold-500" : "w-0"}`} /></div>
                <div className={`mt-2 text-[11px] uppercase tracking-[0.16em] ${ok || current ? "text-forest-900" : "text-forest-900/40"}`}>{i + 1} {t}{ok && " ✓"}</div>
              </li>
            );
          })}
        </ol>
      </div>
      <form action={submit} onInput={(e) => track(e.currentTarget)} onChange={(e) => track(e.currentTarget)} className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
        <div className="space-y-5">
          <div className={box}>
            <h2 className={h2}>{num(done.contact, "1")}Who&rsquo;s ordering?</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required className="field" autoComplete="name" /></div>
              <div><label className="label" htmlFor="phone">Phone (WhatsApp)</label><input id="phone" name="phone" required className="field" placeholder="03xx xxxxxxx" inputMode="tel" autoComplete="tel" /></div>
            </div>
          </div>
          <div className={box}>
            <h2 className={h2}>{num(done.delivery, "2")}When should it <em className="text-wine-800">arrive?</em></h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="area">Area</label>
                <select id="area" name="area" className="field" value={area} onChange={(e) => setArea(e.target.value)} required>
                  <option value="">Select your area</option>
                  {LAHORE_AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
                <p className="mt-1.5 text-[12px] text-stone-500">Delivery is {rs(fee)} anywhere in Lahore.</p>
              </div>
              <div className="sm:col-span-2"><label className="label" htmlFor="address">Delivery address</label><textarea id="address" name="address" required className="field min-h-20" placeholder="House, street, block and landmark. Add the recipient's name and phone if different." /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="date">Delivery date</label><input id="date" type="date" name="date" min={earliest} required className="field" /></div>
              <fieldset className="sm:col-span-2">
                <legend className="label">Time of day</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {DELIVERY_WINDOWS.map((w) => (
                    <label key={w} className={`cursor-pointer rounded-[14px] border px-3 py-3 text-center text-[14px] transition ${win === w ? "border-forest-900 bg-forest-900 text-cream-50" : "border-forest-900/15 bg-white hover:border-forest-900/40"}`}>
                      <input type="radio" name="window" value={w} required checked={win === w} onChange={() => setWin(w)} className="sr-only" />
                      {w}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="card">Card message (optional)</label>
                <textarea id="card" name="card" value={card} onChange={(e) => setCard(e.target.value)} maxLength={CARD_MAX} rows={2} className="field min-h-16" placeholder="Happy birthday, Ammi! Love you always." />
                <div className="mt-1 flex justify-between text-[12px] text-stone-500"><span>Printed on our card, exactly as shown below.</span><span className="tabular-nums">{card.length}/{CARD_MAX}</span></div>
                {(card.trim() || secret) && (
                  <div className="mt-3 rounded-2xl bg-cream-200/60 p-4 sm:p-6">
                    <div className="mb-2 text-[11px] uppercase tracking-[0.14em] text-stone-500">Your card</div>
                    <GiftCard message={card} secret={secret} className="mx-auto max-w-[420px] -rotate-1 drop-shadow-[0_10px_18px_rgba(60,40,20,.14)]" />
                  </div>
                )}
              </div>
              <label className={`sm:col-span-2 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${secret ? "border-rose-700 bg-blush-100" : "border-forest-900/15 bg-white hover:border-forest-900/40"}`}>
                <input type="checkbox" checked={secret} onChange={(e) => setSecret(e.target.checked)} className="mt-1 h-4 w-4 accent-rose-700" />
                <span>
                  <span className="block text-[15px] font-medium">Surprise mode 🤫</span>
                  <span className="block text-[13px] leading-relaxed text-forest-900/65">We keep your name a secret. The card will say &ldquo;From someone who adores you 🌸&rdquo;{secret ? " under your message" : ""}, and we won&rsquo;t tell them who sent it.</span>
                </span>
              </label>
              <div className="sm:col-span-2"><label className="label" htmlFor="notes">Notes (optional)</label><textarea id="notes" name="notes" className="field min-h-20" placeholder="An exact time, surprise instructions" /></div>
            </div>
            <p className="mt-3 text-[13px] text-stone-500">{promise ? `${promise} ` : ""}We confirm the delivery time with you on WhatsApp.</p>
          </div>
          <div className={box}>
            <h2 className={h2}>{num(false, "3")}How would you like to pay?</h2>
            <div className="space-y-2" role="radiogroup" aria-label="Payment method">
              {methods.map((m) => (
                <label key={m} className={`block cursor-pointer rounded-2xl border bg-white p-5 transition ${chosen === m ? "border-forest-900" : "border-forest-900/15 hover:border-forest-900/40"}`}>
                  <span className="flex items-center gap-3">
                    <input type="radio" name="pay" value={m} checked={chosen === m} onChange={() => setMethod(m)} className="h-4 w-4 accent-forest-900" />
                    <span className="font-medium">{PAY_LABEL[m]}</span>
                  </span>
                  {chosen === m && <span className="mt-1.5 block pl-7 text-[14px] text-forest-900/65">{payHelp[m]}</span>}
                </label>
              ))}
              {pay.codMax > 0 && !methods.includes("COD") && (
                <p className="text-[13px] text-stone-500">Cash on delivery is available for orders up to {rs(pay.codMax)}.</p>
              )}
            </div>
          </div>
        </div>

        <aside>
          <div className="rounded-[22px] bg-white p-6 shadow-[0_24px_60px_-30px_rgba(17,26,21,.25)] lg:sticky lg:top-28 md:p-7">
            <h2 className="mb-4 font-display text-[26px]">Order summary</h2>
            <ul className="divide-y divide-line">
              {items.map((i) => (
                <li key={lineKey(i)} className="py-3">
                  <div className="flex items-center gap-4">
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-cream-200">
                      <ProductImage image={i.image} type={i.type} name={i.name} />
                    </div>
                    <div className="flex-1 text-[14px]"><div>{i.name}</div>{i.options && <div className="text-[13px] text-forest-900/70">{favourChoiceText(i.options)}</div>}<div className="text-stone-500">Qty {i.qty}</div></div>
                    <div className="text-[14px] tabular-nums">{rs(i.price * i.qty)}</div>
                  </div>
                  {(() => {
                    const note = noteFor(i);
                    return note && (
                      <div className="mt-3">
                        <label htmlFor={`msg-${lineKey(i)}`} className="text-[12px] text-stone-500">{note.label} (optional)</label>
                        <input id={`msg-${lineKey(i)}`} value={i.message ?? ""} maxLength={CAKE_MESSAGE_MAX} onChange={(e) => setMessage(lineKey(i), e.target.value)}
                          placeholder={note.placeholder} className="field mt-1 py-2" />
                      </div>
                    );
                  })()}
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-2 border-t border-line pt-4 text-[14px]">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{rs(subtotal)}</dd></div>
              {voucher && (
                <div className="flex items-center justify-between text-forest-600">
                  <dt className="flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5" strokeWidth={1.6} /> {voucher.code} <span className="text-stone-500">({voucher.label})</span>
                    <button type="button" onClick={() => setVoucher(null)} aria-label="Remove voucher" className="ml-1 p-1 text-stone-500 hover:text-forest-900"><X className="h-3.5 w-3.5" /></button>
                  </dt>
                  <dd className="tabular-nums">−{rs(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between"><dt>Delivery, handled with care</dt><dd className="tabular-nums">{fee ? rs(fee) : "Free"}</dd></div>
              <div className="flex items-baseline justify-between border-t border-line pt-3"><dt className="font-display text-[22px]">Total</dt><dd className="font-display text-[28px] tabular-nums">{rs(total)}</dd></div>
            </dl>
            {!voucher && (
              <div className="mt-4">
                <label htmlFor="voucher" className="text-[12px] uppercase tracking-[0.12em] text-stone-500">Voucher or friend code?</label>
                <div className="mt-1.5 flex gap-2">
                  <input id="voucher" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Enter code" autoComplete="off"
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyVoucher(); } }}
                    className="field min-w-0 flex-1 py-2.5 uppercase tracking-wider" />
                  <button type="button" onClick={() => applyVoucher()} disabled={checking || !code.trim()} className="btn-ghost shrink-0 px-5 py-2.5">
                    {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                  </button>
                </div>
                {vError && <p className="mt-1.5 text-[13px] text-rose-700" role="alert">{vError}</p>}
              </div>
            )}
            <p className="mt-4 flex gap-2.5 rounded-2xl bg-blush-100 px-4 py-3 text-[13px] leading-relaxed text-forest-900/75">
              <Bloom className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{note}</span>
            </p>
            {error && <p className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-800" role="alert">{error}</p>}
            <button disabled={pending} className="btn-primary mt-6 w-full py-4">
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Lock className="h-3.5 w-3.5" strokeWidth={2} /> Place order · {rs(total)}</>}
            </button>
            <p className="mt-3 text-center text-[12px] text-stone-500">Payment by {chosen === "BANK" || chosen === "COD" ? PAY_LABEL[chosen].toLowerCase() : PAY_LABEL[chosen]}. We confirm every order on WhatsApp. By ordering you agree to our <Link href="/policies" className="underline underline-offset-2">policies</Link>.</p>
          </div>
        </aside>
      </form>
    </section>
  );
}
