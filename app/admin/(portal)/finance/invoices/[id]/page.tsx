import { requireOwner } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { rs, date, waLink } from "@/lib/format";
import Invoice from "@/components/admin/Invoice";
import ConfirmButton from "@/components/admin/ConfirmButton";
import PrintButton from "@/components/admin/PrintButton";
import { WhatsAppIcon } from "@/components/store/icons";
import { PenLine } from "lucide-react";
import { deleteInvoice } from "../../../../actions";

/** The page title is also the file name when the bill is saved as a PDF. */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inv = await db.invoice.findUnique({ where: { id }, select: { number: true, issueDate: true, account: { select: { name: true, branch: true } } } });
  return { title: { absolute: inv ? `Delivery bill ${inv.number} - ${inv.account.name} ${inv.account.branch} - ${date(inv.issueDate)}` : "Delivery bill" } };
}

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  const [inv, s] = await Promise.all([db.invoice.findUnique({ where: { id }, include: { items: true, account: true } }), getSettings()]);
  if (!inv) notFound();
  const units = inv.items.reduce((n, i) => n + i.quantity, 0);
  const msg = `Assalam o Alaikum. Delivery note ${inv.number} from The Bouquets: ${units} items delivered on ${date(inv.issueDate)}, worth ${rs(inv.total)}. Thank you.`;

  return (
    <>
      <div className="no-print mb-6 flex flex-wrap items-center gap-2">
        <Link href={`/admin/finance/accounts/${inv.accountId}`} className="text-sm text-forest-700">← {inv.account.name} · {inv.account.branch}</Link>
        <div className="ml-auto flex flex-wrap gap-2">
          {inv.account.contactPhone && <a href={waLink(inv.account.contactPhone, msg)} target="_blank" rel="noreferrer" className="btn-ghost"><WhatsAppIcon className="h-4 w-4" /> Send on WhatsApp</a>}
          <Link href={`/admin/finance/invoices/${inv.id}/edit`} className="btn-ghost"><PenLine className="h-4 w-4" /> Edit</Link>
          <PrintButton />
          <form action={deleteInvoice.bind(null, inv.id)}><ConfirmButton message="Delete this delivery note? Its items come off the stock count.">Delete</ConfirmButton></form>
        </div>
      </div>

      <Invoice
        title="Delivery note"
        number={inv.number}
        business={{ address: s.businessAddress, whatsapp: s.whatsapp, instagram: s.instagram }}
        billedTo={<>
          <div className="font-medium">{inv.account.name}</div>
          <div>{inv.account.branch} branch</div>
          {inv.account.address && <div className="text-neutral-600">{inv.account.address}</div>}
          {inv.account.contactName && <div className="text-neutral-600">Attn: {inv.account.contactName}</div>}
        </>}
        meta={[["Delivery date", date(inv.issueDate)], ["Items", String(units)]]}
        items={inv.items.map((i) => ({ id: i.id, name: i.name, quantity: i.quantity, unit: i.unitPrice }))}
        totals={[]}
        totalLabel="Stock value"
        total={inv.total}
        note={inv.notes || undefined}
        footer="Sale or return: you pay only for what you sell"
      />
    </>
  );
}
