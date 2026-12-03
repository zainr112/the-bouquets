import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { rs, waLink } from "@/lib/format";
import { Reveal } from "@/components/store/Reveal";
import { Sprig, WhatsAppIcon } from "@/components/store/icons";

export const metadata = { title: "Order placed" };

export default async function OrderPlaced({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [o, s] = await Promise.all([db.order.findUnique({ where: { code }, include: { items: true } }), getSettings()]);
  if (!o) notFound();
  const msg = `Hi! I just placed order ${o.code} (${rs(o.total)}) on the website. Name: ${o.customerName}.`;
  return (
    <section className="mx-auto max-w-2xl px-5 py-24 text-center">
      <Reveal>
        <Sprig className="mx-auto mb-6 h-6 w-20 text-forest-600" />
        <div className="eyebrow mb-4 text-forest-700">Order {o.code}</div>
        <h1 className="text-5xl md:text-7xl">Thank you, <span className="italic text-forest-600">{o.customerName.split(" ")[0]}.</span></h1>
        <p className="mx-auto mt-6 max-w-md text-lg text-forest-900/65">We&rsquo;ve got your order and will confirm the details on WhatsApp shortly.</p>
      </Reveal>
      <Reveal delay={0.15}>
        <div className="mt-12 rounded-[28px] bg-cream-50 p-8 text-left">
          <ul className="divide-y divide-forest-900/10 text-sm">
            {o.items.map((i) => <li key={i.id} className="flex justify-between py-3"><span>{i.name} × {i.quantity}</span><span>{rs(i.price * i.quantity)}</span></li>)}
            <li className="flex justify-between py-3"><span>Delivery</span><span>{o.deliveryFee ? rs(o.deliveryFee) : "Free"}</span></li>
            <li className="flex justify-between py-3 text-lg font-medium"><span>Total</span><span>{rs(o.total)}</span></li>
          </ul>
          {o.paymentMethod === "BANK" && (
            <div className="mt-6 rounded-2xl bg-sage-100 p-5 text-sm">
              <div className="mb-2 font-medium">Bank transfer details</div>
              <pre className="whitespace-pre-wrap font-sans text-forest-900/75">{s.bankDetails}</pre>
              <p className="mt-3 text-forest-900/60">Please send the payment screenshot with your order number on WhatsApp.</p>
            </div>
          )}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={waLink(s.whatsapp, msg)} target="_blank" rel="noreferrer" className="btn bg-[#25D366] px-7 py-4 text-forest-950 hover:bg-[#2ee073]"><WhatsAppIcon /> Message us about this order</a>
          <Link href="/shop" className="btn-ghost px-7 py-4">Keep browsing</Link>
        </div>
      </Reveal>
    </section>
  );
}
