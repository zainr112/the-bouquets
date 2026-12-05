"use client";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { rs, waLink } from "@/lib/format";
import { roseSpiral } from "./Doodles";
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

const BLOOMS = [
  { petal: "#b3262e", dark: "#7c161c" }, // red roses
  { petal: "#f1c9c6", dark: "#c98482" }, // blush
  { petal: "#fbf7ef", dark: "#cfc6b4" }, // ivory
  { petal: "#efd27a", dark: "#b8913a" }, // butter
];

/** A galvanised flower bucket, drawn. Shown when a product has no photo yet. */
function Bucket({ tone }: { tone: number }) {
  const c = BLOOMS[tone % BLOOMS.length];
  const heads: [number, number, number][] = [[46, 58, 15], [80, 48, 17], [114, 58, 15], [62, 80, 14], [98, 78, 15], [30, 82, 11], [130, 84, 11]];
  return (
    <svg viewBox="0 0 160 190" className="h-auto w-full" aria-hidden>
      {/* stems & leaves */}
      {[40, 60, 80, 100, 120].map((x) => <path key={x} d={`M${x} 90 Q${80 + (x - 80) * 0.4} 120 ${80 + (x - 80) * 0.3} 130`} stroke="#3f6b4f" strokeWidth="2" fill="none" />)}
      {[[28, 96, -30], [132, 96, 210], [56, 100, -60], [104, 100, 240]].map(([x, y, r]) => (
        <ellipse key={`${x}${y}`} cx={x} cy={y} rx="14" ry="5.5" fill="#4b7a5c" transform={`rotate(${r} ${x} ${y})`} />
      ))}
      {/* blooms */}
      {heads.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={c.petal} stroke={c.dark} strokeWidth="1.2" />
          <path d={roseSpiral(x, y, r * 0.75)} fill="none" stroke={c.dark} strokeWidth="1.2" strokeLinecap="round" />
        </g>
      ))}
      {[[20, 66], [140, 64], [70, 30], [96, 28], [140, 100]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.6" fill="#fdfcf9" stroke="#cfc6b4" strokeWidth="0.8" />)}
      {/* bucket */}
      <path d="M28 112 L132 112 L120 184 L40 184 Z" fill="#b9bfba" stroke="#6f7772" strokeWidth="1.4" />
      <path d="M24 108 L136 108 L134 118 L26 118 Z" fill="#d3d8d4" stroke="#6f7772" strokeWidth="1.4" />
      <path d="M36 140 L124 140 M38 160 L122 160" stroke="#8d958f" strokeWidth="1" />
      <path d="M60 118 L56 184" stroke="#e6e9e7" strokeWidth="3" opacity="0.7" />
    </svg>
  );
}

function CartItem({ p, i }: { p: CardProduct; i: number }) {
  const { add } = useCart();
  return (
    <div className="flex flex-col items-center">
      <Link href={`/product/${p.slug}`} className="relative block w-full max-w-[190px]" aria-label={p.name}>
        {p.image ? (
          <span className="block aspect-[4/5] overflow-hidden border-[5px] border-cream-50 bg-cream-200 shadow-[0_1px_3px_rgba(27,42,34,0.18)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 hover:scale-[1.03]" />
          </span>
        ) : <Bucket tone={i} />}
        {/* hanging tag */}
        <span className="absolute -right-2 top-[64%] flex rotate-6 flex-col items-center" aria-hidden>
          <span className="h-4 w-px bg-forest-900/50" />
          <span className="bg-[#c8a77c] px-2 py-1 text-[10px] font-semibold tabular-nums tracking-wide text-forest-950 shadow-sm">{rs(p.price)}</span>
        </span>
      </Link>
      <div className="mt-2 text-center">
        <Link href={`/product/${p.slug}`} className="font-display text-[15px] leading-tight md:text-[18px]">{p.name}</Link>
        {p.inStock ? (
          <button onClick={() => add({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, type: p.type })}
            className="mt-1.5 block w-full text-[11px] uppercase tracking-[0.16em] underline underline-offset-4 hover:text-forest-600">
            Add to bag
          </button>
        ) : (
          <div className="mt-1.5 text-[11px] uppercase tracking-[0.16em] text-stone-500">Sold out</div>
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
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 px-5 pt-8 pb-6 md:grid-cols-4 md:gap-7 md:px-4 md:pt-10">
          {products.slice(0, 4).map((p, i) => <CartItem key={p.id} p={p} i={i} />)}
        </div>
      </div>

      {/* counter top */}
      <div className="relative z-10 -mx-1 h-3.5 rounded-[2px] md:-mx-3" style={{ background: "#8a6a49", boxShadow: "inset 0 -3px 0 rgba(0,0,0,0.15)" }} aria-hidden />

      {/* cart body */}
      <div className="relative mx-2 px-3 pt-5 pb-10 text-cream-100 sm:px-4 md:mx-4 md:px-8 md:pt-8 md:pb-16" style={{ background: GREEN }}>
        <div className="grid grid-cols-1 gap-5 border border-cream-100/15 p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1fr)] md:items-center md:gap-8 md:p-7">
          {/* specials board */}
          <div className="order-2 min-w-0 bg-[#2b2f2c] p-4 text-[13px] shadow-[inset_0_0_0_3px_#8a6a49] md:order-1">
            <div className="mb-2 font-display text-[19px] italic text-cream-50">{c.specialsTitle}</div>
            <ul className="space-y-1.5 text-cream-100/85">
              {specials.map((s) => (
                <li key={s.name} className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 leading-snug md:truncate">{s.name}</span>
                  <span className="hidden min-w-4 flex-1 border-b border-dotted border-cream-100/25 md:block" />
                  <span className="shrink-0 whitespace-nowrap tabular-nums">{rs(s.price)}</span>
                </li>
              ))}
            </ul>
          </div>
          {/* wording */}
          <div className="order-1 min-w-0 text-center md:order-2">
            {c.tagline && <div className="eyebrow text-[10px] text-cream-100/55">{c.tagline}</div>}
            {headline && <div className="mt-2 font-display text-[28px] leading-tight text-cream-50 sm:text-[30px] md:text-[36px]">{headline}</div>}
          </div>
          {/* actions */}
          <div className="order-3 flex min-w-0 flex-col items-center gap-3 md:items-end">
            <a href={waLink(whatsapp, c.bellMessage)} target="_blank" rel="noreferrer" className="btn-light w-full py-3.5 md:w-auto">{c.bellText}</a>
            {c.linkText && <Link href="/trending" className="text-[12px] uppercase tracking-[0.14em] text-cream-100/70 underline-offset-4 hover:underline">{c.linkText}</Link>}
          </div>
        </div>
        {/* handle */}
        <span className="absolute -right-10 top-8 hidden h-[5px] w-12 rounded-full md:block" style={{ background: BRASS }} aria-hidden />
      </div>

      {/* wheels */}
      <div className="relative -mt-8 flex justify-between px-7 md:-mt-16 md:px-16" aria-hidden>
        <Wheel className="h-16 w-16 sm:h-20 sm:w-20 md:h-32 md:w-32" />
        <Wheel className="h-16 w-16 sm:h-20 sm:w-20 md:h-32 md:w-32" />
      </div>
      <div className="mx-auto -mt-2 h-3 w-[86%] rounded-[50%] bg-black/10 blur-[3px]" aria-hidden />
    </div>
  );
}
