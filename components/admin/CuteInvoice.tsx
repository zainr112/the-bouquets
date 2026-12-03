import { rs } from "@/lib/format";
import Logo from "@/components/Logo";

type Item = { id: string; name: string; quantity: number; unit: number };

/** A tiny five-petal flower. */
function Flower({ className = "h-5 w-5", petal = "#E9C3C0", center = "#F2C14E" }: { className?: string; petal?: string; center?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="12" cy="6.5" rx="3.6" ry="5" fill={petal} transform={`rotate(${a} 12 12)`} />)}
      <circle cx="12" cy="12" r="3" fill={center} />
    </svg>
  );
}

export default function CuteInvoice({
  number, badges, business, billedTo, meta, items, totals, totalLabel, total, paid, note, noteTitle, bankDetails, thanks,
}: {
  number: string;
  badges?: React.ReactNode;
  business: { address: string; whatsapp: string; instagram: string };
  billedTo: React.ReactNode;
  meta: [string, string][];
  items: Item[];
  totals: [string, string][];
  totalLabel: string;
  total: number;
  paid?: boolean;
  note?: string;
  noteTitle?: string;
  bankDetails?: string;
  thanks: string;
}) {
  const tints = ["bg-blush-100", "bg-butter-100", "bg-sage-100", "bg-lilac-100"];
  return (
    <div className="relative mx-auto max-w-3xl overflow-hidden rounded-[32px] bg-white shadow-[0_30px_60px_-35px_rgba(18,40,29,0.45)] [print-color-adjust:exact] [-webkit-print-color-adjust:exact] print:max-w-none print:shadow-none">
      {/* scalloped ribbon */}
      <div className="relative h-16 bg-blush-200">
        <div className="absolute inset-x-0 -bottom-3 h-3" style={{ background: "radial-gradient(circle at 12px 0, var(--color-blush-200) 11px, transparent 12px) 0 0 / 24px 12px repeat-x" }} />
        <div className="absolute inset-0 flex items-center justify-center gap-6">
          {["#C98482", "#F2C14E", "#FFFFFF", "#B9A9D6", "#C98482", "#F2C14E", "#FFFFFF"].map((c, i) => (
            <Flower key={i} className={i % 2 ? "h-4 w-4" : "h-6 w-6"} petal={c} center={c === "#F2C14E" ? "#C98482" : "#F2C14E"} />
          ))}
        </div>
      </div>

      <div className="px-7 pt-10 pb-9 md:px-12 md:pt-12 md:pb-12">
        {/* header */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="flex items-center gap-4">
            <div>
              <Logo className="h-16 md:h-[72px]" />
              <div className="mt-1 text-[13px] leading-relaxed text-forest-900/55">{business.address}<br />{business.whatsapp} · @{business.instagram}</div>
            </div>
          </div>
          <div className="sm:text-right">
            <span className="inline-block rounded-full bg-blush-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-700">Invoice</span>
            <div className="mt-2 font-display text-2xl text-forest-900">{number}</div>
            {badges && <div className="mt-2 flex flex-wrap gap-1.5 sm:justify-end">{badges}</div>}
          </div>
        </div>

        {/* who & when */}
        <div className="mt-9 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-blush-100 p-4 text-sm sm:row-span-1">
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-700">Billed to</div>
            {billedTo}
          </div>
          {meta.map(([k, v], i) => (
            <div key={k} className={`rounded-2xl p-4 text-sm ${tints[(i + 1) % tints.length]}`}>
              <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest-900/50">{k}</div>
              <div className="font-medium text-forest-900">{v}</div>
            </div>
          ))}
        </div>

        {/* items */}
        <div className="mt-9">
          <div className="grid grid-cols-[1fr_auto] gap-2 border-b-2 border-dotted border-blush-300 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-forest-900/45 sm:grid-cols-[1fr_60px_110px_120px]">
            <span>Item</span><span className="hidden text-right sm:block">Qty</span><span className="hidden text-right sm:block">Price</span><span className="text-right">Amount</span>
          </div>
          {items.map((it, i) => (
            <div key={it.id} className="print-avoid-break grid grid-cols-[1fr_auto] items-center gap-2 border-b border-dashed border-forest-900/10 py-3.5 text-sm sm:grid-cols-[1fr_60px_110px_120px]">
              <span className="flex items-center gap-2.5 font-medium text-forest-900">
                <Flower className="h-4 w-4 shrink-0" petal={["#E9C3C0", "#F5E6B3", "#D3DFCF", "#E2DBEE"][i % 4]} center="#C98482" />
                <span>{it.name}<span className="block text-xs font-normal text-forest-900/55 sm:hidden">{it.quantity} × {rs(it.unit)}</span></span>
              </span>
              <span className="hidden text-right sm:block">{it.quantity}</span>
              <span className="hidden text-right text-forest-900/70 sm:block">{rs(it.unit)}</span>
              <span className="text-right font-medium">{rs(it.unit * it.quantity)}</span>
            </div>
          ))}
        </div>

        {/* totals + stamp */}
        <div className="print-avoid-break mt-7 flex flex-col-reverse items-center justify-between gap-6 sm:flex-row print:flex-row">
          <div className="flex-1">
            {paid && (
              <div className="grid h-28 w-28 -rotate-12 place-items-center rounded-full border-[3px] border-dashed border-rose-700/60 text-center text-rose-700/80">
                <div>
                  <div className="font-display text-2xl font-semibold leading-none tracking-wider">PAID</div>
                  <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em]">with love</div>
                  <div className="mt-0.5 text-xs">♥</div>
                </div>
              </div>
            )}
          </div>
          <div className="w-full max-w-xs rounded-2xl bg-butter-100 p-5 text-sm">
            <div className="space-y-1.5">
              {totals.map(([k, v]) => <div key={k} className="flex justify-between text-forest-900/70"><span>{k}</span><span>{v}</span></div>)}
            </div>
            <div className="mt-3 flex items-baseline justify-between border-t-2 border-dotted border-gold-400/60 pt-3">
              <span className="font-medium">{totalLabel}</span>
              <span className="font-display text-3xl text-forest-900">{rs(total)}</span>
            </div>
          </div>
        </div>

        {note && (
          <div className="relative mt-9 rotate-[-0.6deg] rounded-xl bg-lilac-100 px-5 pt-6 pb-4">
            <span aria-hidden className="absolute -top-2.5 left-8 h-5 w-20 rotate-[-4deg] rounded-sm bg-blush-300/80" />
            {noteTitle && <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest-900/50">{noteTitle}</div>}
            <div className="whitespace-pre-wrap font-display text-lg italic text-forest-900/85">{note}</div>
          </div>
        )}

        {bankDetails && (
          <div className="mt-6 rounded-2xl border-2 border-dashed border-sage-300 p-4 text-[13px] text-forest-900/75">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest-700">Payment details</div>
            <pre className="whitespace-pre-wrap font-sans">{bankDetails}</pre>
          </div>
        )}

        {/* thank you */}
        <div className="print-avoid-break mt-10 text-center">
          <div className="flex items-center justify-center gap-3 text-blush-300">
            <span className="h-px w-12 bg-current" /><Flower className="h-5 w-5" petal="#E9C3C0" center="#C98482" /><span className="h-px w-12 bg-current" />
          </div>
          <p className="mt-3 font-display text-xl italic text-rose-700">{thanks}</p>
          <p className="mt-1 text-xs text-forest-900/45">Made with love in Lahore</p>
        </div>
      </div>
    </div>
  );
}
