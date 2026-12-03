import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { rs, date, waLink, ORDER_STATUS } from "@/lib/format";
import { Badge } from "@/components/admin/ui";
import CuteInvoice from "@/components/admin/CuteInvoice";
import PrintButton from "@/components/admin/PrintButton";
import { WhatsAppIcon } from "@/components/store/icons";

export default async function OrderInvoice({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; delivered?: string }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [o, s] = await Promise.all([db.order.findUnique({ where: { id }, include: { items: true } }), getSettings()]);
  if (!o) notFound();

  const number = `INV-${o.code}`;
  const paid = o.paymentStatus === "PAID";
  const method = o.paymentMethod === "BANK" ? "Bank transfer" : "Cash on delivery";
  const first = o.customerName.split(" ")[0] || "there";

  const lines = [
    `Assalam o Alaikum ${first}! 🌸`,
    `Here is your invoice from The Bouquets.`,
    ``,
    `*Invoice ${number}*`,
    `Date: ${date(o.createdAt)}${o.deliveryDate ? ` · Delivery: ${date(o.deliveryDate)}` : ""}`,
    ``,
    ...o.items.map((i) => `• ${i.quantity} × ${i.name} — ${rs(i.price * i.quantity)}`),
    ...(o.deliveryFee ? [`• Delivery — ${rs(o.deliveryFee)}`] : []),
    ``,
    `*Total: ${rs(o.total)}*`,
    paid ? `Status: Paid ✅` : `Status: Payment due (${method})`,
    ...(!paid && o.paymentMethod === "BANK" && s.bankDetails ? [``, `Bank details:`, s.bankDetails] : []),
    ``,
    `Thank you for ordering with us! 💐`,
  ];

  return (
    <>
      <div className="no-print mb-6 flex flex-wrap items-center gap-2">
        <Link href={`/admin/orders/${o.id}`} className="text-sm text-forest-700">← Order {o.code}</Link>
        <div className="ml-auto flex flex-wrap gap-2">
          {o.phone && (
            <a href={waLink(o.phone, lines.join("\n"))} target="_blank" rel="noreferrer" className="btn bg-[#25D366] text-forest-950 hover:bg-[#2ee073]">
              <WhatsAppIcon className="h-4 w-4" /> Send to customer
            </a>
          )}
          <PrintButton />
        </div>
      </div>

      {(sp.saved || sp.delivered) && (
        <div className="no-print mx-auto mb-6 flex max-w-3xl items-center gap-3 rounded-2xl bg-sage-100 px-5 py-4 text-sm text-forest-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          {sp.saved ? "Order logged. Its invoice is ready to send or print." : "Order marked as delivered. Here is its invoice."}
        </div>
      )}

      <CuteInvoice
        number={number}
        badges={<><Badge value={o.paymentStatus} /><Badge value={o.status} label={ORDER_STATUS[o.status]} /></>}
        business={{ address: s.businessAddress, whatsapp: s.whatsapp, instagram: s.instagram }}
        billedTo={<>
          <div className="font-medium text-forest-900">{o.customerName}</div>
          <div>{o.phone}</div>
          {(o.address || o.area) && <div className="mt-0.5 whitespace-pre-wrap text-forest-900/60">{[o.address, o.area].filter(Boolean).join(", ")}</div>}
        </>}
        meta={[["Order date", date(o.createdAt)], ["Delivery", o.deliveryDate ? date(o.deliveryDate) : "To be confirmed"]]}
        items={o.items.map((i) => ({ id: i.id, name: i.name, quantity: i.quantity, unit: i.price }))}
        totals={[["Subtotal", rs(o.subtotal)], ["Delivery", o.deliveryFee ? rs(o.deliveryFee) : "Free"], ["Payment", method]]}
        totalLabel={paid ? "Paid" : "Total due"}
        total={o.total}
        paid={paid}
        note={o.cardMessage ? `“${o.cardMessage}”` : undefined}
        noteTitle="Your card message"
        bankDetails={!paid && o.paymentMethod === "BANK" ? s.bankDetails : undefined}
        thanks={`Thank you, ${first}! We hope it made someone smile.`}
      />
    </>
  );
}
