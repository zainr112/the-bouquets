import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { rs, date, waLink } from "@/lib/format";
import { invoiceStatus } from "@/lib/finance";
import { Badge } from "@/components/admin/ui";
import CuteInvoice from "@/components/admin/CuteInvoice";
import ConfirmButton from "@/components/admin/ConfirmButton";
import PrintButton from "@/components/admin/PrintButton";
import { WhatsAppIcon } from "@/components/store/icons";
import { deleteInvoice } from "../../../../actions";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [inv, s] = await Promise.all([db.invoice.findUnique({ where: { id }, include: { items: true, payments: true, account: true } }), getSettings()]);
  if (!inv) notFound();
  const paid = inv.payments.reduce((n, p) => n + p.amount, 0);
  const status = invoiceStatus(inv.total, paid, inv.dueDate);
  const msg = `Assalam o Alaikum! Invoice ${inv.number} from The Bouquets for stock delivered on ${date(inv.issueDate)}: ${rs(inv.total)}${paid ? ` (${rs(inv.total - paid)} remaining)` : ""}, due ${date(inv.dueDate)}. Thank you!`;

  return (
    <>
      <div className="no-print mb-6 flex flex-wrap items-center gap-2">
        <Link href={`/admin/finance/accounts/${inv.accountId}`} className="text-sm text-forest-700">← {inv.account.name} · {inv.account.branch}</Link>
        <div className="ml-auto flex flex-wrap gap-2">
          {inv.account.contactPhone && <a href={waLink(inv.account.contactPhone, msg)} target="_blank" rel="noreferrer" className="btn-ghost"><WhatsAppIcon className="h-4 w-4" /> Send reminder</a>}
          <PrintButton />
          <form action={deleteInvoice.bind(null, inv.id)}><ConfirmButton message="Delete this invoice? Linked payments stay on the account.">Delete</ConfirmButton></form>
        </div>
      </div>

      <CuteInvoice
        number={inv.number}
        badges={<Badge value={status} />}
        business={{ address: s.businessAddress, whatsapp: s.whatsapp, instagram: s.instagram }}
        billedTo={<>
          <div className="font-medium text-forest-900">{inv.account.name}</div>
          <div>{inv.account.branch}</div>
          {inv.account.address && <div className="mt-0.5 text-forest-900/60">{inv.account.address}</div>}
        </>}
        meta={[["Delivered", date(inv.issueDate)], ["Payment due", date(inv.dueDate)]]}
        items={inv.items.map((i) => ({ id: i.id, name: i.name, quantity: i.quantity, unit: i.unitPrice }))}
        totals={[["Total", rs(inv.total)], ...(paid > 0 ? [["Paid", `− ${rs(paid)}`] as [string, string]] : [])]}
        totalLabel={paid >= inv.total ? "Paid" : "Balance due"}
        total={paid >= inv.total ? inv.total : inv.total - paid}
        paid={false}
        note={inv.notes || undefined}
        noteTitle="Notes"
        bankDetails={paid < inv.total ? s.bankDetails : undefined}
        thanks="Thank you for growing with us!"
      />
    </>
  );
}
