import { rs } from "@/lib/format";
import Logo from "@/components/Logo";

type Item = { id: string; name: string; quantity: number; unit: number; detail?: string };

/** Plain, printable A4 invoice used for customer orders and bakery stock deliveries. */
export default function Invoice({
  title = "Invoice", number, status, business, billedTo, meta, items, totals, totalLabel, total, note, noteTitle, bankDetails, footer,
}: {
  title?: string;
  number: string;
  status?: { label: string; paid: boolean };
  business: { address: string; whatsapp: string; instagram: string };
  billedTo: React.ReactNode;
  meta: [string, string][];
  items: Item[];
  totals: [string, string][];
  totalLabel: string;
  total: number;
  note?: string;
  noteTitle?: string;
  bankDetails?: string;
  footer?: string;
}) {
  const label = "text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-500";
  return (
    <div id="invoice-doc" className="@container mx-auto max-w-[820px] bg-white text-[13px] text-neutral-900 shadow-[0_1px_3px_rgba(0,0,0,0.08),0_12px_32px_-16px_rgba(0,0,0,0.18)] [print-color-adjust:exact] [-webkit-print-color-adjust:exact] print:max-w-none print:shadow-none">
      <div className="h-1.5 bg-forest-900" />
      <div className="px-8 py-10 @min-[768px]:px-14 @min-[768px]:py-12">
        {/* header */}
        <div className="flex flex-col justify-between gap-8 @min-[640px]:flex-row print:flex-row">
          <div>
            <Logo tone="green" className="h-16" />
            <div className="mt-3 leading-relaxed text-neutral-600">
              The Bouquets<br />{business.address}<br />WhatsApp {business.whatsapp} · Instagram @{business.instagram}
            </div>
          </div>
          <div className="@min-[640px]:text-right print:text-right">
            <div className="font-display text-[34px] leading-none tracking-wide uppercase">{title}</div>
            <div className="mt-2 font-medium tabular-nums">{number}</div>
            {status && (
              <div className={`mt-3 inline-block border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${status.paid ? "border-forest-800 text-forest-800" : "border-neutral-400 text-neutral-700"}`}>
                {status.label}
              </div>
            )}
          </div>
        </div>

        {/* parties & dates */}
        <div className="mt-10 grid gap-6 border-y border-neutral-200 py-6 @min-[640px]:grid-cols-[1.4fr_1fr_1fr] print:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className={label}>Bill to</div>
            <div className="mt-2 leading-relaxed">{billedTo}</div>
          </div>
          {meta.map(([k, v]) => (
            <div key={k}>
              <div className={label}>{k}</div>
              <div className="mt-2 font-medium">{v}</div>
            </div>
          ))}
        </div>

        {/* items */}
        <table className="mt-8 w-full border-collapse">
          <thead>
            <tr className="border-b-2 border-neutral-900 text-left">
              <th className={`${label} w-8 pb-2.5 text-neutral-900`}>#</th>
              <th className={`${label} pb-2.5 text-neutral-900`}>Description</th>
              <th className={`${label} w-14 pb-2.5 text-right text-neutral-900`}>Qty</th>
              <th className={`${label} hidden w-28 pb-2.5 text-right text-neutral-900 @min-[640px]:table-cell print:table-cell`}>Unit price</th>
              <th className={`${label} w-32 pb-2.5 text-right text-neutral-900`}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={it.id} className="print-avoid-break border-b border-neutral-200 align-top">
                <td className="py-3 text-neutral-500 tabular-nums">{i + 1}</td>
                <td className="py-3 pr-3">{it.name}{it.detail && <span className="block italic text-neutral-600">{it.detail}</span>}<span className="block text-neutral-500 @min-[640px]:hidden print:hidden">{rs(it.unit)} each</span></td>
                <td className="py-3 text-right tabular-nums">{it.quantity}</td>
                <td className="hidden py-3 text-right tabular-nums @min-[640px]:table-cell print:table-cell">{rs(it.unit)}</td>
                <td className="py-3 text-right tabular-nums">{rs(it.unit * it.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* totals */}
        <div className="print-avoid-break mt-6 flex justify-end">
          <dl className="w-full max-w-[300px]">
            {totals.map(([k, v]) => (
              <div key={k} className="flex justify-between py-1.5 text-neutral-700"><dt>{k}</dt><dd className="tabular-nums">{v}</dd></div>
            ))}
            <div className="mt-2 flex items-baseline justify-between border-t-2 border-neutral-900 pt-3">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.14em]">{totalLabel}</dt>
              <dd className="text-[20px] font-semibold tabular-nums">{rs(total)}</dd>
            </div>
          </dl>
        </div>

        {(bankDetails || note) && (
          <div className="print-avoid-break mt-10 grid gap-6 border-t border-neutral-200 pt-6 @min-[640px]:grid-cols-2 print:grid-cols-2">
            {bankDetails && (
              <div>
                <div className={label}>Payment details</div>
                <pre className="mt-2 whitespace-pre-wrap font-sans leading-relaxed">{bankDetails}</pre>
                <p className="mt-2 text-neutral-500">Please quote <span className="text-neutral-900">{number}</span> as the reference.</p>
              </div>
            )}
            {note && (
              <div>
                <div className={label}>{noteTitle ?? "Notes"}</div>
                <p className="mt-2 whitespace-pre-wrap leading-relaxed">{note}</p>
              </div>
            )}
          </div>
        )}

        <div className="mt-12 border-t border-neutral-200 pt-5 text-center text-[11px] text-neutral-500">
          {footer ?? "Thank you for your business"} · The Bouquets, Lahore
        </div>
      </div>
    </div>
  );
}
