"use client";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { rs, isFavour, FAVOUR_MIN } from "@/lib/format";
import ProductImage from "./ProductImage";

export type CardProduct = {
  id: string; slug: string; name: string; price: number; comparePrice: number | null;
  image: string | null; type: string; trending: boolean; inStock: boolean;
};

export default function ProductCard({ p }: { p: CardProduct; index?: number }) {
  const { add } = useCart();
  const onSale = !!p.comparePrice && p.comparePrice > p.price;
  // Favours need an event, design, colour and quantity first, so their button opens the product page.
  const favour = isFavour(p);
  return (
    <div className="group flex flex-col">
      <Link href={`/product/${p.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-cream-200">
        <div className="h-full w-full transition duration-700 ease-out group-hover:scale-[1.03]">
          <ProductImage image={p.image} type={p.type} name={p.name} />
        </div>
        {(!p.inStock || onSale) && (
          <span className="absolute left-0 top-3 bg-cream-50 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em]">
            {!p.inStock ? "Sold out" : "Sale"}
          </span>
        )}
        {p.inStock && (
          <button
            onClick={(e) => { e.preventDefault(); if (favour) { window.location.assign(`/product/${p.slug}`); return; } add({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, type: p.type }); }}
            className="absolute inset-x-3 bottom-3 hidden translate-y-2 bg-cream-50/95 py-3 text-[12px] uppercase tracking-[0.14em] opacity-0 transition duration-300 hover:bg-forest-900 hover:text-cream-50 group-hover:translate-y-0 group-hover:opacity-100 md:block"
            aria-label={favour ? `Choose options for ${p.name}` : `Add ${p.name} to bag`}
          >
            {favour ? "Choose options" : "Add to bag"}
          </button>
        )}
      </Link>
      <div className="mt-3.5 flex flex-1 flex-col">
        <Link href={`/product/${p.slug}`} className="font-display text-[19px] leading-snug md:text-[21px]">{p.name}</Link>
        <div className="mt-1 flex items-baseline gap-2 text-[14px]">
          <span>{rs(p.price)}{favour && <span className="text-stone-500"> each, min {FAVOUR_MIN}</span>}</span>
          {onSale && <span className="text-stone-500 line-through">{rs(p.comparePrice!)}</span>}
        </div>
        {p.inStock && (favour ? (
          <Link href={`/product/${p.slug}`} className="mt-3 border border-forest-900/25 py-2.5 text-center text-[11px] uppercase tracking-[0.14em] md:hidden">
            Choose options
          </Link>
        ) : (
          <button
            onClick={() => add({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, type: p.type })}
            className="mt-3 border border-forest-900/25 py-2.5 text-[11px] uppercase tracking-[0.14em] md:hidden"
            aria-label={`Add ${p.name} to bag`}
          >
            Add to bag
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProductGrid({ products }: { products: CardProduct[] }) {
  if (!products.length) return <p className="py-20 text-center text-stone-500">No products here yet. Please check back soon, or message us for a custom order.</p>;
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-14 lg:grid-cols-4">
      {products.map((p) => <ProductCard key={p.id} p={p} />)}
    </div>
  );
}
