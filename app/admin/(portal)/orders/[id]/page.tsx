import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, PenLine } from "lucide-react";
import { requireUser } from "@/lib/auth";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { db } from "@/lib/db";
import { rs, date, ORDER_STATUS, waLink, noteTag } from "@/lib/format";
import { PageHead, Badge } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/store/icons";
import { updateOrder, deleteOrder } from "../../../actions";
import { getSettings, rewards } from "@/lib/settings";
import { orderNumberFor, stampCard } from "@/lib/rewards";
import { PAY_LABEL } from "@/lib/order-options";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [o, me] = await Promise.all([db.order.findUnique({ where: { id }, include: { items: { include: { product: { select: { type: true } } } } } }), requireUser()]);
  if (!o) notFound();
  const r = rewards(await getSettings());
  const card = stampCard(await orderNumberFor(o.phone, o.createdAt), r.stamps);
  const confirmMsg = `Hi ${o.customerName.split(" ")[0]}! This is The Bouquets 🌸 Your order ${o.code} (${rs(o.total)}) is confirmed${o.deliveryDate ? ` for ${date(o.deliveryDate)}` : ""}. Thank you!`;
  return (
    <>
      <PageHead title={`Order ${o.code}`} sub={`Placed ${date(o.createdAt)}`}>
        <Link href={`/admin/orders/${o.id}/invoice`} className="btn-ghost"><FileText className="h-4 w-4" /> Invoice</Link>
        <Link href={`/admin/orders/${o.id}/edit`} className="btn-ghost"><PenLine className="h-4 w-4" /> Edit</Link>
        <a href={waLink(o.phone, confirmMsg)} target="_blank" rel="noreferrer" className="btn bg-[#25D366] text-forest-950 hover:bg-[#2ee073]"><WhatsAppIcon className="h-4 w-4" /> Message customer</a>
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
        <form action={updateOrder} className="card h-fit space-y-5 p-6">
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
      </div>
      {me.role === "OWNER" && (
        <form action={deleteOrder.bind(null, o.id)} className="mt-8 flex justify-end">
          <ConfirmButton message={`Delete order ${o.code} and its invoice? This cannot be undone.`}>Delete order</ConfirmButton>
        </form>
      )}
    </>
  );
}
