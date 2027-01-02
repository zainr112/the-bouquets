import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSettings, rewards } from "@/lib/settings";
import { orderNumberFor, referralCodeFor, rewardsFor, stampCard } from "@/lib/rewards";
import RewardsCard from "@/components/store/RewardsCard";
import { rs, waLink, noteTag } from "@/lib/format";
import { PAY_LABEL } from "@/lib/order-options";
import { Celebrate } from "@/components/store/Delight";
import { STEPS, readTimes, stepIndex } from "@/lib/tracking";
import { ReviewForm, ReminderForm } from "./Forms";

export const metadata = { title: "Your order", robots: { index: false, follow: false } };

export default async function OrderPlaced({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [o, s] = await Promise.all([db.order.findUnique({ where: { code }, include: { items: { include: { product: { select: { type: true } } } } } }), getSettings()]);
  if (!o) notFound();
  const r = rewards(s);
  const [nth, friendCode, thanks, reviewed] = await Promise.all([
    orderNumberFor(o.phone, o.createdAt),
    r.referral ? referralCodeFor(o.phone, o.customerName) : Promise.resolve(""),
    rewardsFor(o.phone),
    db.review.findFirst({ where: { orderId: o.id }, select: { id: true } }),
  ]);
  const at = stepIndex(o.status);
  const times: Record<string, string> = { ...readTimes(o.statusTimes), PENDING: o.createdAt.toISOString() };
  const fresh = o.status === "PENDING";
  const delivered = o.status === "DELIVERED";
  const first = o.customerName.split(" ")[0];
  const stamp = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  // How this order is paid: cash on delivery needs no transfer; the others show where to send the money.
  const cod = o.paymentMethod === "COD";
  const method = PAY_LABEL[o.paymentMethod] ?? "Bank transfer";
  const payTo = o.paymentMethod === "JAZZCASH" ? s.jazzcash : o.paymentMethod === "EASYPAISA" ? s.easypaisa : s.bankDetails;
  const msg = cod
    ? `Hi! I just placed order ${o.code} (${rs(o.total)}) on the website, cash on delivery. Name: ${o.customerName}.`
    : `Hi! I just placed order ${o.code} (${rs(o.total)}) on the website. Name: ${o.customerName}. Sharing the ${method} payment screenshot.`;
  return (
    <section className="container-x max-w-2xl py-16 md:py-24">
      <Celebrate />
      <div className="text-center">
        {/* a wax seal with the shop's monogram, pressed onto the page */}
        <div className="tb-seal mx-auto mb-6 grid h-[92px] w-[92px] place-items-center rounded-full md:h-[108px] md:w-[108px]" aria-hidden>
          <span className="font-display text-[36px] italic tracking-[-0.06em] text-[#f0d9c0] md:text-[42px]">TB</span>
        </div>
        <div className="eyebrow mb-3 text-gold-500">Order {o.code}</div>
        <h1 className="text-[40px] md:text-[56px]">{delivered ? `Delivered, ${first}` : fresh ? `Thank you, ${first}` : `On its way soon, ${first}`}</h1>
        <p className="mt-2 font-script text-[30px] leading-none text-forest-600">{delivered ? "we hope they loved it" : "we can\u2019t wait to make it"}</p>
        {fresh && <p className="mx-auto mt-4 max-w-md text-[16px] text-forest-900/65">{cod
          ? "We have received your order. Please message us on WhatsApp so we can confirm it. You pay in cash when it arrives."
          : `We have received your order. To confirm it, please complete the ${method === "Bank transfer" ? "bank transfer" : `${method} payment`} below and send us the screenshot on WhatsApp.`}</p>}
        <p className="mt-3 text-[13px] text-stone-500">Keep this page: it shows where your order is. We also send each step on WhatsApp.</p>
      </div>

      {o.status === "CANCELLED" ? (
        <p className="mt-10 rounded-[22px] bg-white px-6 py-5 text-center text-[15px]">This order was cancelled. If this is a surprise to you, please <a href={waLink(s.whatsapp, `Hi! About my order ${o.code}`)} className="underline underline-offset-2">message us on WhatsApp</a>.</p>
      ) : (
        <div className="mt-10 rounded-[22px] bg-white px-6 py-6 shadow-[0_24px_60px_-34px_rgba(17,26,21,.3)] md:px-8 md:py-7">
          <div className="eyebrow mb-5 text-stone-500">Where your order is</div>
          <ol className="relative">
            {STEPS.map((st, i) => {
              const done = i <= at, now = i === at;
              return (
                <li key={st.key} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < STEPS.length - 1 && <span className={`absolute left-[11px] top-6 h-[calc(100%-16px)] w-px ${i < at ? "bg-forest-900" : "bg-line"}`} aria-hidden />}
                  <span className={`relative z-10 mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[12px] ${done ? "border-forest-700 bg-forest-700 text-cream-50" : "border-forest-900/20 bg-white text-transparent"} ${now && !delivered ? "animate-pulse ring-4 ring-gold-400/40" : ""}`}>✓</span>
                  <span className="min-w-0">
                    <span className={`block text-[15px] ${done ? "font-medium text-forest-900" : "text-forest-900/45"}`}>{st.label}</span>
                    <span className="block text-[13px] text-stone-500">{done && times[st.key] ? stamp(times[st.key]) : now || i === at + 1 ? st.note : ""}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          {o.readyPhoto && (
            <figure className="mt-6 border-t border-line pt-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={o.readyPhoto} alt={`Order ${o.code} before it left the studio`} className="mx-auto aspect-[4/5] w-full max-w-sm rounded-2xl object-cover" />
              <figcaption className="mt-2 text-center text-[13px] text-stone-500">Your order, just before it left the studio</figcaption>
            </figure>
          )}
        </div>
      )}

      {delivered && (
        <div className="mt-6 rounded-[22px] bg-white px-6 py-6 md:px-8">
          <div className="eyebrow mb-1 text-stone-500">Leave a review</div>
          {reviewed ? <p className="text-[15px] text-forest-900/80">Thank you for your review 🌸</p> : (
            <>
              <p className="mb-5 text-[15px] text-forest-900/70">It helps other people in Lahore choose, and it means a lot to us.</p>
              <ReviewForm code={o.code} firstName={first} />
            </>
          )}
        </div>
      )}

      {!fresh || o.paymentStatus === "PAID" ? null : cod ? (
      <div className="mt-6 overflow-hidden rounded-[22px] bg-white">
        <div className="border-b border-line px-6 py-4 eyebrow text-stone-500">Cash on delivery</div>
        <div className="px-6 py-5">
          <div className="flex items-baseline justify-between">
            <span className="text-[14px] text-stone-500">Amount to pay on delivery</span>
            <span className="font-display text-[28px]">{rs(o.total)}</span>
          </div>
        </div>
        <div className="border-t border-line px-6 pb-6 pt-4">
          <a href={waLink(s.whatsapp, msg)} target="_blank" rel="noreferrer" className="btn-primary w-full py-4">Confirm on WhatsApp</a>
        </div>
      </div>
      ) : (
      <div className="mt-6 overflow-hidden rounded-[22px] bg-white">
        <div className="border-b border-line px-6 py-4 eyebrow text-stone-500">Step 1 · {method}</div>
        <div className="px-6 py-5">
          <pre className="whitespace-pre-wrap font-sans text-[15px] leading-relaxed">{payTo}</pre>
          <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
            <span className="text-[14px] text-stone-500">Amount to pay</span>
            <span className="font-display text-[28px]">{rs(o.total)}</span>
          </div>
          <p className="mt-2 text-[13px] text-stone-500">Please use <span className="text-forest-900">{o.code}</span> as the payment reference.</p>
        </div>
        <div className="border-t border-line px-6 py-4 eyebrow text-stone-500">Step 2 · Send the screenshot</div>
        <div className="px-6 pb-6 pt-2">
          <a href={waLink(s.whatsapp, msg)} target="_blank" rel="noreferrer" className="btn-primary w-full py-4">Send on WhatsApp</a>
        </div>
      </div>
      )}

      {o.status !== "CANCELLED" && (
        <div className="mt-6 rounded-[22px] bg-white px-6 py-6 md:px-8">
          <div className="eyebrow mb-1 text-stone-500">Remind me next year</div>
          <p className="mb-5 text-[15px] text-forest-900/70">Was this for a birthday or an anniversary? We will send you a WhatsApp a few days before next time.</p>
          <ReminderForm code={o.code} defaultDate={o.deliveryDate} />
        </div>
      )}

      {o.secretSender && (
        <p className="mt-6 rounded-[22px] bg-blush-100 px-6 py-4 text-[14px] text-forest-900/80">🤫 <b>Surprise mode is on.</b> We won&rsquo;t tell them who sent it. The card will say &ldquo;From someone who adores you 🌸&rdquo;.</p>
      )}

      <RewardsCard card={stampCard(nth, r.stamps)} reward={r.reward} code={friendCode} referral={r.referral}
        thanks={thanks.filter((t) => t.code !== o.voucherCode).map((t) => ({ code: t.code, value: t.value }))} />

      <div className="mt-6 rounded-[22px] bg-white px-6 py-5 md:px-8">
        <div className="eyebrow mb-3 text-stone-500">Order summary</div>
        <ul className="text-[14px]">
          {o.items.map((i) => <li key={i.id} className="flex justify-between border-b border-line py-3"><span>{i.name} × {i.quantity}{i.message && <span className="block text-[13px] italic text-rose-700">{noteTag({ name: i.name, type: i.product?.type })}: &ldquo;{i.message}&rdquo;</span>}</span><span className="tabular-nums">{rs(i.price * i.quantity)}</span></li>)}
          {o.discount > 0 && <li className="flex justify-between border-b border-line py-3 text-forest-600"><span>{o.referralCode ? `Friend code ${o.referralCode}` : `Voucher ${o.voucherCode}`}</span><span className="tabular-nums">−{rs(o.discount)}</span></li>}
          <li className="flex justify-between border-b border-line py-3"><span>Delivery{o.area ? ` (${o.area})` : ""}</span><span className="tabular-nums">{o.deliveryFee ? rs(o.deliveryFee) : "Free"}</span></li>
          <li className="flex items-baseline justify-between pt-4"><span className="font-display text-[20px]">Total</span><span className="font-display text-[24px] tabular-nums">{rs(o.total)}</span></li>
        </ul>
      </div>
      <div className="mt-10 text-center"><Link href="/shop" className="btn-ghost px-8 py-3.5">Keep shopping</Link></div>
    </section>
  );
}
