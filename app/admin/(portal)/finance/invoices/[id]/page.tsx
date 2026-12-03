import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { rs, date, waLink } from "@/lib/format";
import { invoiceStatus } from "@/lib/finance";
import { Badge } from "@/components/admin/ui";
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

      <div className="mx-auto max-w-3xl rounded-[24px] bg-white p-8 shadow-sm md:p-14 print:max-w-none print:rounded-none print:p-0 print:shadow-none">
        <div className="flex flex-col justify-between gap-8 sm:flex-row">
          <div>
            <div className="font-display text-sm italic tracking-[0.2em] text-forest-900/60">the</div>
            <div className="font-display text-4xl leading-none text-forest-900">Bouquets</div>
            <div className="mt-3 text-sm text-forest-900/60">{s.businessAddress}<br />{s.whatsapp} · @{s.instagram}</div>
          </div>
          <div className="sm:text-right">
            <div className="eyebrow text-forest-900/45">Invoice</div>
            <div className="font-display text-3xl">{inv.number}</div>
            <div className="mt-2"><Badge value={status} /></div>
          </div>
        </div>
        <div className="mt-10 grid gap-6 border-y border-forest-900/10 py-6 text-sm sm:grid-cols-3">
          <div><div className="eyebrow mb-1 text-forest-900/45">Billed to</div><div className="font-medium">{inv.account.name}</div><div>{inv.account.branch}</div>{inv.account.address && <div className="text-forest-900/60">{inv.account.address}</div>}</div>
          <div><div className="eyebrow mb-1 text-forest-900/45">Delivered</div>{date(inv.issueDate)}</div>
          <div><div className="eyebrow mb-1 text-forest-900/45">Payment due</div>{date(inv.dueDate)}</div>
        </div>
        <table className="mt-6 w-full text-sm">
          <thead><tr className="text-left text-[11px] uppercase tracking-wider text-forest-900/50"><th className="py-2">Item</th><th className="py-2 text-right">Qty</th><th className="py-2 text-right">Unit</th><th className="py-2 text-right">Amount</th></tr></thead>
          <tbody>
            {inv.items.map((i) => (
              <tr key={i.id} className="border-t border-forest-900/5"><td className="py-3">{i.name}</td><td className="py-3 text-right">{i.quantity}</td><td className="py-3 text-right">{rs(i.unitPrice)}</td><td className="py-3 text-right">{rs(i.quantity * i.unitPrice)}</td></tr>
            ))}
          </tbody>
        </table>
        <div className="mt-6 ml-auto w-full max-w-xs space-y-2 border-t border-forest-900/10 pt-4 text-sm">
          <div className="flex justify-between"><span>Total</span><span className="font-medium">{rs(inv.total)}</span></div>
          {paid > 0 && <div className="flex justify-between text-forest-900/60"><span>Paid</span><span>− {rs(paid)}</span></div>}
          <div className="flex justify-between border-t border-forest-900/10 pt-2 font-display text-2xl"><span>Due</span><span>{rs(Math.max(0, inv.total - paid))}</span></div>
        </div>
        {inv.notes && <p className="mt-8 text-sm text-forest-900/70">{inv.notes}</p>}
        <div className="mt-10 rounded-xl bg-cream-100 p-4 text-xs text-forest-900/70 print:bg-transparent print:p-0">
          <div className="mb-1 font-semibold uppercase tracking-wider">Payment details</div>
          <pre className="whitespace-pre-wrap font-sans">{s.bankDetails}</pre>
        </div>
        <p className="mt-10 text-center font-display text-lg italic text-forest-900/50">Thank you for growing with us ✿</p>
      </div>
    </>
  );
}
