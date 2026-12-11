import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSettings, rewards } from "@/lib/settings";
import { orderNumberFor, referralCodeFor, rewardsFor, stampCard } from "@/lib/rewards";
import RewardsCard from "@/components/store/RewardsCard";
import { rs, waLink, noteTag } from "@/lib/format";
import { PAY_LABEL } from "@/lib/order-options";
import { Celebrate } from "@/components/store/Delight";
import { Sprig } from "@/components/store/Doodles";

export const metadata = { title: "Order placed", robots: { index: false, follow: false } };

export default async function OrderPlaced({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [o, s] = await Promise.all([db.order.findUnique({ where: { code }, include: { items: { include: { product: { select: { type: true } } } } } }), getSettings()]);
  if (!o) notFound();
  const r = rewards(s);
  const [nth, friendCode, thanks] = await Promise.all([
    orderNumberFor(o.phone, o.createdAt),
    r.referral ? referralCodeFor(o.phone, o.customerName) : Promise.resolve(""),
    rewardsFor(o.phone),
  ]);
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
        <Sprig className="mx-auto mb-4 h-5 w-28 text-rose-700" />
        <div className="eyebrow mb-4 text-stone-500">Order {o.code}</div>
        <h1 className="text-[40px] md:text-[56px]">Thank you, {o.customerName.split(" ")[0]}</h1>
        <p className="mt-1 font-script text-[30px] leading-none text-rose-700">we can&rsquo;t wait to make it</p>
        <p className="mx-auto mt-4 max-w-md text-[16px] text-forest-900/65">{cod
          ? "We have received your order. Please message us on WhatsApp so we can confirm it. You pay in cash when it arrives."
          : `We have received your order. To confirm it, please complete the ${method === "Bank transfer" ? "bank transfer" : `${method} payment`} below and send us the screenshot on WhatsApp.`}</p>
      </div>

      {cod ? (
      <div className="mt-12 border border-line bg-white">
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
      <div className="mt-12 border border-line bg-white">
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

      {o.secretSender && (
        <p className="mt-8 bg-blush-100 px-6 py-4 text-[14px] text-forest-900/80">🤫 <b>Surprise mode is on.</b> We won&rsquo;t tell them who sent it. The card will say &ldquo;From someone who adores you 🌸&rdquo;.</p>
      )}

      <RewardsCard card={stampCard(nth, r.stamps)} reward={r.reward} code={friendCode} referral={r.referral}
        thanks={thanks.filter((t) => t.code !== o.voucherCode).map((t) => ({ code: t.code, value: t.value }))} />

      <div className="mt-8 border border-line bg-white px-6 py-5">
        <div className="eyebrow mb-3 text-stone-500">Order summary</div>
        <ul className="text-[14px]">
          {o.items.map((i) => <li key={i.id} className="flex justify-between border-b border-line py-3"><span>{i.name} × {i.quantity}{i.message && <span className="block text-[13px] italic text-rose-700">{noteTag({ name: i.name, type: i.product?.type })}: &ldquo;{i.message}&rdquo;</span>}</span><span className="tabular-nums">{rs(i.price * i.quantity)}</span></li>)}
          {o.discount > 0 && <li className="flex justify-between border-b border-line py-3 text-forest-600"><span>{o.referralCode ? `Friend code ${o.referralCode}` : `Voucher ${o.voucherCode}`}</span><span className="tabular-nums">−{rs(o.discount)}</span></li>}
          <li className="flex justify-between border-b border-line py-3"><span>Delivery{o.area ? ` (${o.area})` : ""}</span><span className="tabular-nums">{o.deliveryFee ? rs(o.deliveryFee) : "Free"}</span></li>
          <li className="flex justify-between pt-4 text-[16px] font-medium"><span>Total</span><span className="tabular-nums">{rs(o.total)}</span></li>
        </ul>
      </div>
      <div className="mt-8 text-center"><Link href="/shop" className="text-[12px] uppercase tracking-[0.14em] underline underline-offset-4">Continue shopping</Link></div>
    </section>
  );
}
