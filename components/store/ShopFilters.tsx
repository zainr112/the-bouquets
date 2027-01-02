"use client";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";

/** Search, price and sort for the shop. Choices apply straight away; search applies on Enter. */
export default function ShopFilters({ sp, prices }: { sp: Record<string, string | undefined>; prices: [string, string][] }) {
  const router = useRouter();
  const go = (patch: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...sp, ...patch })) if (v) q.set(k, v);
    const s = q.toString();
    router.push(s ? `/shop?${s}` : "/shop", { scroll: false });
  };
  const sel = "min-w-0 flex-1 sm:flex-none appearance-none rounded-full border border-forest-900/15 bg-white py-2.5 pl-4 pr-9 text-[13px] outline-none transition hover:border-forest-900/40 focus:border-forest-900 bg-[length:10px] bg-[right_14px_center] bg-no-repeat";
  const caret = { backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%231b2a22' stroke-width='1.4'/%3E%3C/svg%3E\")" };
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <form action="/shop" className="relative min-w-0 basis-full sm:basis-auto sm:flex-1 sm:max-w-sm" onSubmit={(e) => { e.preventDefault(); go({ q: String(new FormData(e.currentTarget).get("q") || "").trim() || undefined }); }}>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-900/40" strokeWidth={1.6} />
        <label htmlFor="q" className="sr-only">Search the shop</label>
        <input id="q" type="search" name="q" defaultValue={sp.q ?? ""} placeholder="Search red roses, bento cake…" maxLength={60}
          className="w-full rounded-full border border-forest-900/15 bg-white py-2.5 pl-10 pr-4 text-base outline-none transition focus:border-forest-900 sm:text-[13px]" />
      </form>
      <SlidersHorizontal className="ml-auto hidden h-4 w-4 text-forest-900/50 sm:block" strokeWidth={1.6} />
      <label htmlFor="price" className="sr-only">Price</label>
      <select id="price" value={sp.price ?? ""} onChange={(e) => go({ price: e.target.value || undefined })} className={sel} style={caret}>
        <option value="">Any price</option>
        {prices.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
      <label htmlFor="sort" className="sr-only">Sort</label>
      <select id="sort" value={sp.sort ?? ""} onChange={(e) => go({ sort: e.target.value || undefined })} className={sel} style={caret}>
        <option value="">Most loved</option>
        <option value="new">Newest</option>
        <option value="low">Price: low to high</option>
        <option value="high">Price: high to low</option>
      </select>
    </div>
  );
}
