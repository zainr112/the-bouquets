"use client";
import Link from "next/link";
import { useRef } from "react";
import { Heart, Plus } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useSaved } from "@/lib/saved";
import { flyToBag } from "@/lib/fly";
import { rs, isFavour, FAVOUR_MIN, PRODUCT_TYPES } from "@/lib/format";
import ProductImage from "./ProductImage";

export type CardProduct = {
  id: string; slug: string; name: string; price: number; comparePrice: number | null;
  image: string | null; type: string; trending: boolean; inStock: boolean;
};

/** The heart that saves a product to the customer's list (kept on their phone). */
export function SaveHeart({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const { has, toggle } = useSaved();
  const on = has(id);
  return (
    <button type="button" aria-pressed={on} aria-label={on ? `Remove ${name} from saved` : `Save ${name}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(id); if (!on) (e.currentTarget as HTMLElement).animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }], { duration: 300 }); }}
      className={`grid h-9 w-9 place-items-center rounded-full backdrop-blur transition ${on ? "bg-wine-800 text-cream-50" : "bg-cream-50/90 text-wine-800 hover:bg-white"} ${className}`}>
      <Heart className="h-4 w-4" strokeWidth={1.7} fill={on ? "currentColor" : "none"} />
    </button>
  );
}

export default function ProductCard({ p, feature = false }: { p: CardProduct; index?: number; feature?: boolean }) {
  const { add } = useCart();
  const photo = useRef<HTMLDivElement>(null);
  const onSale = !!p.comparePrice && p.comparePrice > p.price;
  // Favours need an event, design, colour and quantity first, so their button opens the product page.
  const favour = isFavour(p);
  const quickAdd = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (favour) { window.location.assign(`/product/${p.slug}`); return; }
    void flyToBag(photo.current).then(() => add({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, type: p.type }));
  };
  const badge = (!p.inStock || onSale) && (
    <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] ${!p.inStock ? "bg-cream-50/95 text-forest-900/70" : "bg-wine-800 text-cream-50"}`}>
      {!p.inStock ? "Sold out" : "Sale"}
    </span>
  );

  // The week's favourite: a large photo with its name laid over it.
  if (feature)
    return (
      <Link href={`/product/${p.slug}`} className="tb-rise group relative col-span-2 block overflow-hidden rounded-[22px] bg-cream-200 lg:row-span-2">
        <div ref={photo} className="aspect-[4/3] h-full w-full transition duration-[1200ms] ease-out group-hover:scale-[1.04] lg:aspect-auto">
          <ProductImage image={p.image} type={p.type} name={p.name} sizes="(max-width: 1024px) 100vw, 50vw" eager />
        </div>
        <SaveHeart id={p.id} name={p.name} className="absolute right-4 top-4" />
        {badge}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/85 via-forest-950/40 to-transparent px-5 pt-24 pb-5 text-cream-50 md:px-8 md:pb-8">
          <div className="eyebrow text-blush-300">Most loved this week</div>
          <div className="mt-1.5 font-display text-[28px] leading-[1.05] md:text-[42px]">{p.name}</div>
          <div className="mt-3 flex items-center justify-between gap-4">
            <span className="font-display text-[22px] md:text-[26px]">{rs(p.price)}{onSale && <span className="ml-2 text-[16px] text-cream-50/60 line-through">{rs(p.comparePrice!)}</span>}</span>
            {p.inStock && (
              <button onClick={quickAdd} className="rounded-full border border-cream-50/50 px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] transition hover:bg-cream-50 hover:text-forest-900">
                {favour ? "Choose options" : "Quick add +"}
              </button>
            )}
          </div>
        </div>
      </Link>
    );

  return (
    <div className="tb-rise group flex flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_1px_0_rgba(17,26,21,.04)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_24px_48px_-22px_rgba(17,26,21,.35)]">
      <Link href={`/product/${p.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-cream-200">
        <div ref={photo} className="h-full w-full transition duration-[900ms] ease-out group-hover:scale-[1.05]">
          <ProductImage image={p.image} type={p.type} name={p.name} />
        </div>
        <SaveHeart id={p.id} name={p.name} className="absolute right-3 top-3" />
        {badge}
        {p.inStock && (
          <>
            {/* desktop: a quick-add bar slides up on hover; phones: a round + button */}
            <button onClick={quickAdd} aria-label={favour ? `Choose options for ${p.name}` : `Add ${p.name} to bag`}
              className="absolute inset-x-3 bottom-3 hidden translate-y-3 rounded-xl bg-forest-900 py-3 text-[11px] uppercase tracking-[0.16em] text-cream-50 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 md:block">
              {favour ? "Choose options" : "Quick add +"}
            </button>
            <button onClick={quickAdd} aria-label={favour ? `Choose options for ${p.name}` : `Add ${p.name} to bag`}
              className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-forest-900 text-cream-50 shadow-lg active:scale-95 md:hidden">
              <Plus className="h-4 w-4" strokeWidth={2} />
            </button>
          </>
        )}
      </Link>
      <Link href={`/product/${p.slug}`} className="flex flex-1 flex-col px-3.5 pt-3 pb-4 md:px-4 md:pt-3.5 md:pb-5">
        <span className="eyebrow text-[9.5px] text-gold-500">{PRODUCT_TYPES[p.type] ?? "Gift"}</span>
        <span className="mt-1 font-display text-[17px] leading-snug md:text-[20px]">{p.name}</span>
        <span className="mt-auto flex items-baseline gap-2 pt-1.5">
          <span className="font-display text-[17px] md:text-[19px]">{rs(p.price)}</span>
          {favour && <span className="text-[12px] text-stone-500">each, min {FAVOUR_MIN}</span>}
          {onSale && <span className="text-[13px] text-stone-500 line-through">{rs(p.comparePrice!)}</span>}
        </span>
      </Link>
    </div>
  );
}

export function ProductGrid({ products, feature = false }: { products: CardProduct[]; feature?: boolean }) {
  if (!products.length) return <p className="py-20 text-center text-stone-500">No products here yet. Please check back soon, or message us for a custom order.</p>;
  // With feature on (the shop's main grid), the first product gets the large tile.
  const [first, ...rest] = products;
  return (
    <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
      {feature && products.length > 4 ? <><ProductCard p={first} feature />{rest.map((p) => <ProductCard key={p.id} p={p} />)}</> : products.map((p) => <ProductCard key={p.id} p={p} />)}
    </div>
  );
}
