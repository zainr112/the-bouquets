import { requireOwner } from "@/lib/auth";
import { db } from "@/lib/db";
import { rs, date, todayISO } from "@/lib/format";
import { openInvoices } from "@/lib/finance";
import { PageHead, Empty } from "@/components/admin/ui";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { deleteCombinedPayment } from "@/app/admin/actions";
import CombinedPaymentForm from "./CombinedPaymentForm";

export const metadata = { title: "Payments received" };

const METHOD: Record<string, string> = { CASH: "Cash", BANK: "Bank transfer", CHEQUE: "Cheque" };

export default async function PaymentsPage() {
  await requireOwner();
  const [accounts, invoices, batches] = await Promise.all([
    db.bakeryAccount.findMany({ where: { active: true }, orderBy: [{ name: "asc" }, { branch: "asc" }], select: { id: true, name: true, branch: true } }),
    openInvoices(),
    db.paymentBatch.findMany({ orderBy: [{ date: "desc" }, { createdAt: "desc" }], take: 50, include: { payments: { include: { account: true, invoice: true } } } }),
  ]);
  return (
    <>
      <PageHead title="Payments received" sub="Record one payment that covers several bakeries. It is split across their unpaid invoices, oldest first." />
      <CombinedPaymentForm accounts={accounts} invoices={invoices} today={todayISO()} />

      <h2 className="mt-10 mb-4 font-display text-3xl">History</h2>
      <div className="card overflow-hidden">
        {batches.length === 0 ? <Empty>No combined payments yet.</Empty> : (
          <ul className="divide-y divide-forest-900/5">
            {batches.map((b) => (
              <li key={b.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-2xl">{rs(b.amount)}</div>
                    <div className="text-sm text-forest-900/55">{date(b.date)} · {METHOD[b.method] ?? b.method}{b.reference ? ` · ${b.reference}` : ""}</div>
                    {b.note && <div className="mt-1 text-sm">{b.note}</div>}
                  </div>
                  <form action={deleteCombinedPayment.bind(null, b.id)}>
                    <ConfirmButton message="Delete this combined payment and all its parts?" className="text-xs text-red-700/70 hover:text-red-700">Delete</ConfirmButton>
                  </form>
                </div>
                <table className="mt-3 w-full text-sm">
                  <tbody>
                    {b.payments.map((p) => (
                      <tr key={p.id} className="border-t border-forest-900/5">
                        <td className="py-2 pr-3">{p.account.name} · {p.account.branch}</td>
                        <td className="py-2 pr-3 text-forest-900/55">{p.invoice ? p.invoice.number : "On account"}</td>
                        <td className="py-2 text-right tabular-nums">{rs(p.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
