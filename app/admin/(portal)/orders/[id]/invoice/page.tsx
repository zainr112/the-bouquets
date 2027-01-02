import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, PenLine } from "lucide-react";
import { requireUser } from "@/lib/auth";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { deleteOrder } from "@/app/admin/actions";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { rs, date, waLink, noteTag } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { WhatsAppIcon } from "@/components/store/icons";
import Invoice from "@/components/admin/Invoice";
import PrintButton from "@/components/admin/PrintButton";
import SendInvoicePdf from "@/components/admin/SendInvoicePdf";
import { PAY_LABEL } from "@/lib/order-options";

/** The page title is also the file name when the receipt is saved as a PDF. */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, select: { code: true, customerName: true } });
  return { title: { absolute: o ? `Order receipt INV-${o.code} - ${o.customerName}` : "Order receipt" } };
}

export default async function OrderInvoice({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; delivered?: string }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [o, s, me] = await Promise.all([db.order.findUnique({ where: { id }, include: { items: { include: { product: { select: { type: true } } } } } }), getSettings(), requireUser()]);
  if (!o) notFound();

  const number = `INV-${o.code}`;
  const paid = o.paymentStatus === "PAID";
  const method = (PAY_LABEL[o.paymentMethod] ?? o.paymentMethod);
  // Where an unpaid customer sends the money; empty for cash on delivery.
  const payTo = (o.paymentMethod === "BANK" ? s.bankDetails : o.paymentMethod === "JAZZCASH" ? s.jazzcash : o.paymentMethod === "EASYPAISA" ? s.easypaisa : "").trim();
  const first = o.customerName.split(" ")[0] || "there";

  // A short note that goes with the PDF when it is shared.
  const text = [
    `Assalam o Alaikum ${first},`,
    `Here is your invoice ${number} from The Bouquets.`,
    `Total: ${rs(o.total)} · ${paid ? "Paid" : `Payment due (${method})`}`,
    ``,
    `Thank you for ordering with The Bouquets.`,
  ].join("\n");

  // The whole invoice as a WhatsApp message, opened straight in the customer's chat.
  const invoiceMessage = [
    `Assalam o Alaikum ${first} 🌸`,
    `Here is your invoice from *The Bouquets*.`,
    ``,
    `*Invoice ${number}*`,
    `Date: ${date(o.createdAt)}`,
    `Delivery: ${o.deliveryDate ? date(o.deliveryDate) : "To be confirmed"}${o.area ? ` · ${o.area}` : ""}`,
    ``,
    ...o.items.flatMap((i) => [`• ${i.quantity} × ${i.name}: ${rs(i.price * i.quantity)}`, ...(i.message ? [`   ${noteTag({ name: i.name, type: i.product?.type })}: "${i.message}"`] : [])]),
    ``,
    `Subtotal: ${rs(o.subtotal)}`,
    ...(o.discount ? [`${o.voucherCode ? `Voucher ${o.voucherCode}` : "Discount"}: −${rs(o.discount)}`] : []),
    `Delivery: ${o.deliveryFee ? rs(o.deliveryFee) : "Free"}`,
    `*${paid ? "Total paid" : "Total due"}: ${rs(o.total)}*`,
    ...(o.cardMessage ? [``, `Card message: "${o.cardMessage}"`] : []),
    ...(!paid && payTo
      ? [``, `*Please ${o.paymentMethod === "BANK" ? "transfer" : `send by ${PAY_LABEL[o.paymentMethod]}`} to:*`, payTo, ``, `Send us a screenshot of the payment here and we'll confirm your order. 💐`]
      : paid ? [``, `Payment received, thank you! ✅`] : [``, `Please keep ${rs(o.total)} ready for the rider.`]),
    ``,
    `Track your order: ${SITE_URL}/order/${o.code}`,
    ``,
    `Thank you for choosing The Bouquets 💕`,
  ].join("\n");

  return (
    <>
      <div className="no-print mb-6 flex flex-wrap items-center gap-2">
        <Link href={`/admin/orders/${o.id}`} className="text-sm text-forest-700">← Order {o.code}</Link>
        <div className="ml-auto flex flex-wrap gap-2">
          {o.phone && (
            <a href={waLink(o.phone, invoiceMessage)} target="_blank" rel="noreferrer" className="btn bg-[#25D366] text-forest-950 hover:bg-[#2ee073]">
              <WhatsAppIcon className="h-4 w-4" /> Send on WhatsApp
            </a>
          )}
          {o.phone && (
            <SendInvoicePdf number={number} phone={o.phone} waUrl={waLink(o.phone, text)} text={text} />
          )}
          <Link href={`/admin/orders/${o.id}/edit`} className="btn-ghost"><PenLine className="h-4 w-4" /> Edit</Link>
          <PrintButton />
          {me.role === "OWNER" && <form action={deleteOrder.bind(null, o.id)}><ConfirmButton message={`Delete order ${o.code} and its invoice? This cannot be undone.`}>Delete</ConfirmButton></form>}
        </div>
      </div>

      {(sp.saved || sp.delivered) && (
        <div className="no-print mx-auto mb-6 flex max-w-[820px] items-center gap-3 rounded-md bg-sage-100 px-5 py-4 text-sm text-forest-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          {sp.saved ? "Order logged. Its invoice is ready to send or print." : "Order marked as delivered. Here is its invoice."}
        </div>
      )}

      <Invoice
        number={number}
        status={{ label: paid ? "Paid" : "Payment due", paid }}
        business={{ address: s.businessAddress, whatsapp: s.whatsapp, instagram: s.instagram }}
        billedTo={<>
          <div className="font-medium">{o.customerName}</div>
          <div>{o.phone}</div>
          {(o.address || o.area) && <div className="whitespace-pre-wrap text-neutral-600">{[o.address, o.area].filter(Boolean).join(", ")}</div>}
        </>}
        meta={[["Invoice date", date(o.createdAt)], ["Delivery", o.deliveryDate ? date(o.deliveryDate) : "To be confirmed"]]}
        items={o.items.map((i) => ({ id: i.id, name: i.name, quantity: i.quantity, unit: i.price, detail: i.message ? `${noteTag({ name: i.name, type: i.product?.type })}: "${i.message}"` : undefined }))}
        totals={[["Subtotal", rs(o.subtotal)], ...(o.discount ? [[o.voucherCode ? `Voucher ${o.voucherCode}` : "Discount", `−${rs(o.discount)}`] as [string, string]] : []), [`Delivery${o.area ? ` (${o.area})` : ""}`, o.deliveryFee ? rs(o.deliveryFee) : "Free"], ["Payment method", method]]}
        totalLabel={paid ? "Total paid" : "Total due"}
        total={o.total}
        note={o.cardMessage ? `“${o.cardMessage}”` : undefined}
        noteTitle="Card message"
        bankDetails={!paid ? s.bankDetails : undefined}
      />
    </>
  );
}
