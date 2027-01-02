import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, PenLine, Camera, ExternalLink, Gift } from "lucide-react";
import { requireUser } from "@/lib/auth";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { db } from "@/lib/db";
import { rs, date, ORDER_STATUS, waLink, noteTag } from "@/lib/format";
import { PageHead, Badge } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/store/icons";
import { updateOrder, deleteOrder, setReadyPhoto } from "../../../actions";
import { STEPS, readTimes, stepIndex, trackUrl, updateMessage } from "@/lib/tracking";
import { getSettings, rewards } from "@/lib/settings";
import { orderNumberFor, stampCard } from "@/lib/rewards";
import { PAY_LABEL } from "@/lib/order-options";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [o, me] = await Promise.all([db.order.findUnique({ where: { id }, include: { items: { include: { product: { select: { type: true } } } } } }), requireUser()]);
  if (!o) notFound();
  const r = rewards(await getSettings());
  const card = stampCard(await orderNumberFor(o.phone, o.createdAt), r.stamps);
  const when = o.deliveryDate ? date(o.deliveryDate) : "";
  const times = readTimes(o.statusTimes);
  const at = stepIndex(o.status);
  const msgFor = (k: string) => updateMessage(o, k, when);
  return (
    <>
      <PageHead title={`Order ${o.code}`} sub={`Placed ${date(o.createdAt)}`}>
        <Link href={`/admin/orders/${o.id}/invoice`} className="btn-ghost"><FileText className="h-4 w-4" /> Invoice</Link>
        <Link href={`/admin/orders/${o.id}/edit`} className="btn-ghost"><PenLine className="h-4 w-4" /> Edit</Link>
        {o.cardMessage && <Link href={`/admin/orders/${o.id}/card`} className="btn-ghost"><Gift className="h-4 w-4" /> Print card</Link>}
        <a href={waLink(o.phone, msgFor(o.status))} target="_blank" rel="noreferrer" className="btn bg-[#25D366] text-forest-950 hover:bg-[#2ee073]"><WhatsAppIcon className="h-4 w-4" /> Message customer</a>
      </PageHead>
      {(o.secretSender || card?.earned || o.referralCode) && (
        <div className="mb-6 space-y-2">
          {o.secretSender && (
            <div className="rounded-xl border border-rose-300 bg-blush-200 px-5 py-4">
              <div className="font-medium">🤫 Surprise order: keep the sender secret</div>
              <div className="mt-1 text-sm text-forest-900/70">Don&rsquo;t tell the recipient who sent it. Sign the card &ldquo;From someone who adores you 🌸&rdquo;.</div>
            </div>
          )}
          {card?.earned && (
            <div className="rounded-xl border border-gold-500/50 bg-butter-100 px-5 py-4">
              <div className="font-medium">🌸 Stamp card full: this is their order number {r.stamps} on the card</div>
              <div className="mt-1 text-sm text-forest-900/70">Add {r.reward} with this order.</div>
            </div>
          )}
          {o.referralCode && (
            <div className="rounded-xl border border-forest-900/15 bg-cream-50 px-5 py-3 text-sm">Used a friend&rsquo;s code: <span className="font-medium">{o.referralCode}</span>. The friend got a thank-you voucher (see Vouchers).</div>
          )}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead><tr><th className="th">Item</th><th className="th">Qty</th><th className="th text-right">Price</th></tr></thead>
              <tbody>
                {o.items.map((i) => <tr key={i.id}><td className="td">{i.name}{i.message && <div className="mt-1 inline-block rounded bg-blush-200 px-2 py-0.5 text-[13px] italic text-rose-800">{noteTag({ name: i.name, type: i.product?.type })}: &ldquo;{i.message}&rdquo;</div>}</td><td className="td">{i.quantity}</td><td className="td text-right">{rs(i.price * i.quantity)}</td></tr>)}
                {o.discount > 0 && <tr><td className="td text-forest-900/60" colSpan={2}>{o.voucherCode ? `Voucher ${o.voucherCode}` : "Discount"}</td><td className="td text-right">−{rs(o.discount)}</td></tr>}
                <tr><td className="td text-forest-900/60" colSpan={2}>Delivery</td><td className="td text-right">{rs(o.deliveryFee)}</td></tr>
                <tr><td className="td text-lg font-medium" colSpan={2}>Total</td><td className="td text-right text-lg font-medium">{rs(o.total)}</td></tr>
              </tbody>
            </table>
          </div>
          <div className="card grid gap-5 p-6 sm:grid-cols-2">
            {[
              ["Customer", o.customerName], ["Phone", o.phone], ["Address", o.address], ["Area", o.area || "Not set"],
              ["Delivery date", o.deliveryDate ? date(o.deliveryDate) : "Not set"], ["Payment method", (PAY_LABEL[o.paymentMethod] ?? o.paymentMethod)],
            ].map(([k, v]) => <div key={k}><div className="text-xs uppercase tracking-wider text-forest-900/45">{k}</div><div className="mt-1 whitespace-pre-wrap">{v}</div></div>)}
            {o.cardMessage && <div className="sm:col-span-2 rounded-xl bg-blush-200 p-4"><div className="text-xs uppercase tracking-wider text-forest-900/50">Card message</div><div className="mt-1 font-display text-xl italic">&ldquo;{o.cardMessage}&rdquo;</div></div>}
          </div>
        </div>
        <div className="space-y-6">
        {/* keyed so the fields show the saved values again after an update (React resets a form after its action) */}
        <form key={`${o.status}-${o.paymentStatus}-${o.notes.length}`} action={updateOrder} className="card h-fit space-y-5 p-6">
          <input type="hidden" name="id" value={o.id} />
          <div className="flex items-center gap-2"><Badge value={o.status} label={ORDER_STATUS[o.status]} /><Badge value={o.paymentStatus} /></div>
          <div><label className="label">Order status</label>
            <select name="status" defaultValue={o.status} className="field">{Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </div>
          <div><label className="label">Payment</label>
            <select name="paymentStatus" defaultValue={o.paymentStatus} className="field"><option value="UNPAID">Unpaid</option><option value="PAID">Paid</option></select>
          </div>
          <div><label className="label">Notes</label><textarea name="notes" rows={4} defaultValue={o.notes} className="field" /></div>
          <button className="btn-primary w-full">Update order</button>
        </form>
        {o.status !== "CANCELLED" && (
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div className="font-medium">Keep the customer posted</div>
              <a href={trackUrl(o.code)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-forest-900/60 hover:text-forest-900">Their tracking page <ExternalLink className="h-3 w-3" /></a>
            </div>
            <p className="mt-1 text-sm text-forest-900/60">Change the status above, then send that step on WhatsApp. Each message has their tracking link.</p>
            <ol className="mt-4 space-y-2">
              {STEPS.map((st, i) => (
                <li key={st.key} className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm ${i === at ? "bg-blush-200" : ""}`}>
                  <span className={i <= at ? "text-forest-900" : "text-forest-900/40"}>
                    {i <= at ? "✓ " : ""}{st.label}
                    {times[st.key] && <span className="ml-2 text-xs text-forest-900/45">{new Date(times[st.key]).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>}
                  </span>
                  {i > 0 && <a href={waLink(o.phone, msgFor(st.key))} target="_blank" rel="noreferrer" className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs ${i === at ? "bg-[#25D366] text-forest-950" : "border border-forest-900/15 text-forest-900/70 hover:border-forest-900/40"}`}><WhatsAppIcon className="h-3 w-3" /> Send</a>}
                </li>
              ))}
            </ol>
          </div>
        )}
        <form action={setReadyPhoto} encType="multipart/form-data" className="card space-y-3 p-6">
          <input type="hidden" name="id" value={o.id} />
          <div className="flex items-center gap-2 font-medium"><Camera className="h-4 w-4" /> Photo before it leaves</div>
          {o.readyPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={o.readyPhoto} alt="The order before it left" className="aspect-[4/5] w-full rounded-lg object-cover" />
          ) : <p className="text-sm text-forest-900/60">Take a photo of the finished order. The customer sees it on their tracking page (not the recipient).</p>}
          <input type="file" name="photo" accept="image/*" capture="environment" className="field py-2 text-sm" />
          <div className="flex gap-2">
            <button className="btn-primary flex-1">{o.readyPhoto ? "Replace photo" : "Add photo"}</button>
            {o.readyPhoto && <button name="remove" value="1" className="btn-ghost">Remove</button>}
          </div>
        </form>
        </div>
      </div>
      {me.role === "OWNER" && (
        <form action={deleteOrder.bind(null, o.id)} className="mt-8 flex justify-end">
          <ConfirmButton message={`Delete order ${o.code} and its invoice? This cannot be undone.`}>Delete order</ConfirmButton>
        </form>
      )}
    </>
  );
}
