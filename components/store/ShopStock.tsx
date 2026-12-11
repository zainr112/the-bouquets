import type { ShopShelf } from "@/lib/finance";

/** Which ready-made pieces each bakery has today. */
export default function ShopStock({ shops, compact = false }: { shops: ShopShelf[]; compact?: boolean }) {
  const withItems = shops.filter((s) => s.items.length);
  if (!withItems.length) return null;
  return (
    <div className={`grid gap-3 ${compact ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
      {withItems.map((s) => {
        const any = s.items.some((i) => i.available);
        return (
          <div key={s.id} className="border border-line bg-white px-5 py-4">
            <div className="flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <div className="font-display text-[21px] leading-tight">{s.name}</div>
                <div className="text-[12px] uppercase tracking-[0.12em] text-stone-500">{s.branch}</div>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${any ? "bg-sage-200 text-forest-800" : "bg-cream-200 text-stone-500"}`}>
                {any ? "In stock today" : "Restocking soon"}
              </span>
            </div>
            {s.address && (
              <div className={`mt-2 text-forest-900/60 ${compact ? "text-[12px]" : "text-[13px]"}`}>
                {s.address}{" "}
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name} ${s.branch} ${s.address}`)}`} target="_blank" rel="noreferrer"
                  className="whitespace-nowrap underline underline-offset-2 hover:text-forest-900">Map</a>
              </div>
            )}
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {s.items.map((i) => (
                <li key={i.name} className={`rounded-full border px-2.5 py-1 text-[12px] ${i.available ? "border-forest-900/25 text-forest-900" : "border-transparent bg-cream-100 text-stone-400 line-through"}`}>
                  {i.available ? "✓ " : ""}{i.name}<span className="sr-only">{i.available ? " available" : " sold out"}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
