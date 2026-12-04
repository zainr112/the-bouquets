"use client";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { rs, waLink } from "@/lib/format";
import ProductImage from "./ProductImage";
import type { CardProduct } from "./ProductCard";
import type { StallConfig } from "@/lib/stall";

const GREEN = "#24392d";
const CREAM = "#fdfcf9";
const BRASS = "#b08d4f";

/** A spoked cart wheel. */
function Wheel({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <circle cx="50" cy="50" r="46" fill="none" stroke={GREEN} strokeWidth="7" />
      <circle cx="50" cy="50" r="40" fill="none" stroke={BRASS} strokeWidth="1.5" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6;
        return <line key={i} x1={50 + Math.cos(a) * 8} y1={50 + Math.sin(a) * 8} x2={50 + Math.cos(a) * 41} y2={50 + Math.sin(a) * 41} stroke={GREEN} strokeWidth="3" strokeLinecap="round" />;
      })}
      <circle cx="50" cy="50" r="9" fill={GREEN} />
      <circle cx="50" cy="50" r="4" fill={BRASS} />
    </svg>
  );
}

function CartItem({ p }: { p: CardProduct }) {
  const { add } = useCart();
  return (
    <div className="flex w-[64%] shrink-0 snap-start flex-col sm:w-[40%] md:w-auto">
      <Link href={`/product/${p.slug}`} className="block aspect-[4/5] overflow-hidden border-[5px] border-cream-50 bg-cream-200 shadow-[0_10px_24px_-14px_rgba(0,0,0,0.5)]">
        <ProductImage image={p.image} type={p.type} name={p.name} />
      </Link>
      {/* crate front */}
      <div className="-mt-3 relative z-10 mx-auto h-4 w-[88%] rounded-[2px] bg-[#8a6a49] shadow-[inset_0_-2px_0_rgba(0,0,0,0.18)]" aria-hidden />
      <div className="mt-3 text-center">
        <Link href={`/product/${p.slug}`} className="font-display text-[18px] leading-tight">{p.name}</Link>
        <div className="mt-0.5 text-[13px] text-stone-500">{rs(p.price)}</div>
        {p.inStock ? (
          <button onClick={() => add({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, type: p.type })}
            className="mt-2 text-[11px] uppercase tracking-[0.16em] underline underline-offset-4 hover:text-forest-600">
            Add to bag
          </button>
        ) : (
          <div className="mt-2 text-[11px] uppercase tracking-[0.16em] text-stone-500">Sold out</div>
        )}
      </div>
    </div>
  );
}

export default function FlowerCart({ products, whatsapp, config: c }: { products: CardProduct[]; whatsapp: string; config: StallConfig }) {
  const specials = c.specials.length ? c.specials : products.slice(0, 4).map((p) => ({ name: p.name, price: p.price }));
  const headline = [c.headline, c.headlineAccent].filter(Boolean).join(" ");

  return (
    <div className="relative mx-auto max-w-[1060px] pt-14 md:pt-16">
      {/* hanging sign */}
      <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 text-center">
        <div className="mx-auto flex w-[150px] justify-between px-6" aria-hidden><span className="h-5 w-px bg-forest-900/60" /><span className="h-5 w-px bg-forest-900/60" /></div>
        <div className="whitespace-nowrap border border-forest-900 bg-cream-50 px-6 py-2 font-display text-[19px] leading-none md:px-8 md:text-[24px]">
          {c.sign}
        </div>
      </div>

      {/* awning */}
      <div className="relative z-10">
        <div className="h-3 rounded-t-[3px]" style={{ background: GREEN }} />
        <div className="h-12 md:h-16" style={{ background: `repeating-linear-gradient(90deg, ${GREEN} 0 28px, ${CREAM} 28px 56px)` }} />
        <div
          className="h-[14px]"
          style={{
            background: `radial-gradient(circle at 14px 0, ${GREEN} 13.5px, transparent 14px) 0 0 / 56px 14px repeat-x, radial-gradient(circle at 42px 0, ${CREAM} 13.5px, transparent 14px) 0 0 / 56px 14px repeat-x`,
            filter: "drop-shadow(0 3px 2px rgba(0,0,0,0.12))",
          }}
          aria-hidden
        />
      </div>

      {/* poles + shelf of products */}
      <div className="relative px-3 md:px-10">
        <span className="absolute inset-y-0 left-2 w-[5px] md:left-6" style={{ background: GREEN }} aria-hidden />
        <span className="absolute inset-y-0 right-2 w-[5px] md:right-6" style={{ background: GREEN }} aria-hidden />
        <div className="-mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pt-8 pb-6 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-4 md:gap-7 md:overflow-visible md:px-4 md:pt-10">
          {products.slice(0, 4).map((p) => <CartItem key={p.id} p={p} />)}
        </div>
      </div>

      {/* counter top */}
      <div className="relative z-10 -mx-1 h-3.5 rounded-[2px] md:-mx-3" style={{ background: "#8a6a49", boxShadow: "inset 0 -3px 0 rgba(0,0,0,0.15)" }} aria-hidden />

      {/* cart body */}
      <div className="relative mx-2 px-4 pt-6 pb-14 text-cream-100 md:mx-4 md:px-8 md:pt-8 md:pb-16" style={{ background: GREEN }}>
        <div className="grid gap-6 border border-cream-100/15 p-5 md:grid-cols-[1fr_1.1fr_1fr] md:items-center md:gap-8 md:p-7">
          {/* specials board */}
          <div className="order-2 bg-[#2b2f2c] p-4 text-[13px] shadow-[inset_0_0_0_3px_#8a6a49] md:order-1">
            <div className="mb-2 font-display text-[19px] italic text-cream-50">{c.specialsTitle}</div>
            <ul className="space-y-1.5 text-cream-100/85">
              {specials.map((s) => (
                <li key={s.name} className="flex items-baseline gap-2">
                  <span className="truncate">{s.name}</span>
                  <span className="flex-1 border-b border-dotted border-cream-100/25" />
                  <span className="whitespace-nowrap">{rs(s.price)}</span>
                </li>
              ))}
            </ul>
          </div>
          {/* wording */}
          <div className="order-1 text-center md:order-2">
            {c.tagline && <div className="eyebrow text-[10px] text-cream-100/55">{c.tagline}</div>}
            {headline && <div className="mt-2 font-display text-[30px] leading-tight text-cream-50 md:text-[36px]">{headline}</div>}
          </div>
          {/* actions */}
          <div className="order-3 flex flex-col items-center gap-3 md:items-end">
            <a href={waLink(whatsapp, c.bellMessage)} target="_blank" rel="noreferrer" className="btn-light w-full py-3.5 md:w-auto">{c.bellText}</a>
            {c.linkText && <Link href="/trending" className="text-[12px] uppercase tracking-[0.14em] text-cream-100/70 underline-offset-4 hover:underline">{c.linkText}</Link>}
          </div>
        </div>
        {/* handle */}
        <span className="absolute -right-10 top-8 hidden h-[5px] w-12 rounded-full md:block" style={{ background: BRASS }} aria-hidden />
      </div>

      {/* wheels */}
      <div className="relative -mt-12 flex justify-between px-4 md:-mt-16 md:px-16" aria-hidden>
        <Wheel className="h-24 w-24 md:h-32 md:w-32" />
        <Wheel className="h-24 w-24 md:h-32 md:w-32" />
      </div>
      <div className="mx-auto -mt-2 h-3 w-[86%] rounded-[50%] bg-black/10 blur-[3px]" aria-hidden />
    </div>
  );
}
