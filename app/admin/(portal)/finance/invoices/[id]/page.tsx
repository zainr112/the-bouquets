import { requireOwner } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { rs, date, waLink } from "@/lib/format";
import { invoiceStatus } from "@/lib/finance";
import Invoice from "@/components/admin/Invoice";
import ConfirmButton from "@/components/admin/ConfirmButton";
import PrintButton from "@/components/admin/PrintButton";
import { WhatsAppIcon } from "@/components/store/icons";
import { deleteInvoice } from "../../../../actions";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  const [inv, s] = await Promise.all([db.invoice.findUnique({ where: { id }, include: { items: true, payments: true, account: true } }), getSettings()]);
  if (!inv) notFound();
  const paid = inv.payments.reduce((n, p) => n + p.amount, 0);
  const status = invoiceStatus(inv.total, paid, inv.dueDate);
  const msg = `Assalam o Alaikum. Invoice ${inv.number} from The Bouquets for stock delivered on ${date(inv.issueDate)}: ${rs(inv.total)}${paid ? ` (${rs(inv.total - paid)} remaining)` : ""}, due ${date(inv.dueDate)}. Thank you.`;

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

      <Invoice
        number={inv.number}
        status={{ label: { PAID: "Paid", PARTIAL: "Part paid", UNPAID: "Unpaid", OVERDUE: "Overdue" }[status], paid: status === "PAID" }}
        business={{ address: s.businessAddress, whatsapp: s.whatsapp, instagram: s.instagram }}
        billedTo={<>
          <div className="font-medium">{inv.account.name}</div>
          <div>{inv.account.branch} branch</div>
          {inv.account.address && <div className="text-neutral-600">{inv.account.address}</div>}
          {inv.account.contactName && <div className="text-neutral-600">Attn: {inv.account.contactName}</div>}
        </>}
        meta={[["Invoice date", date(inv.issueDate)], ["Due date", date(inv.dueDate)]]}
        items={inv.items.map((i) => ({ id: i.id, name: i.name, quantity: i.quantity, unit: i.unitPrice }))}
        totals={[["Subtotal", rs(inv.total)], ...(paid > 0 ? [["Amount paid", `− ${rs(Math.min(paid, inv.total))}`] as [string, string]] : [])]}
        totalLabel="Balance due"
        total={Math.max(0, inv.total - paid)}
        note={inv.notes || undefined}
        bankDetails={paid < inv.total ? s.bankDetails : undefined}
        footer={`Payment terms: ${inv.account.paymentTerms} days`}
      />
    </>
  );
}
