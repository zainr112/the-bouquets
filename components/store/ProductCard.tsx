"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { useCart } from "@/lib/cart";
import { rs, PRODUCT_TYPES } from "@/lib/format";
import ProductImage from "./ProductImage";

export type CardProduct = {
  id: string; slug: string; name: string; price: number; comparePrice: number | null;
  image: string | null; type: string; trending: boolean; inStock: boolean;
};

export default function ProductCard({ p, index = 0 }: { p: CardProduct; index?: number }) {
  const { add } = useCart();
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.8, delay: (index % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <Link href={`/product/${p.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-[22px] bg-cream-200">
        <div className="h-full w-full transition duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]">
          <ProductImage image={p.image} type={p.type} name={p.name} />
        </div>
        <div className="absolute left-3 top-3 flex gap-1.5">
          {p.trending && <span className="rounded-full bg-cream-50/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-forest-800 backdrop-blur">Trending</span>}
          {p.comparePrice && p.comparePrice > p.price && <span className="rounded-full bg-blush-500 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">Sale</span>}
          {!p.inStock && <span className="rounded-full bg-forest-900/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream-100">Sold out</span>}
        </div>
        {p.inStock && (
          <button
            onClick={(e) => { e.preventDefault(); add({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, type: p.type }); }}
            className="absolute bottom-3 right-3 flex h-11 items-center gap-2 overflow-hidden rounded-full bg-forest-800 px-3.5 text-cream-100 opacity-100 shadow-lg transition-all duration-500 hover:bg-forest-700 md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
            aria-label={`Add ${p.name} to basket`}
          >
            <Plus className="h-4 w-4" />
            <span className="text-[13px]">Add</span>
          </button>
        )}
      </Link>
      <div className="mt-4 flex items-start justify-between gap-3 px-1">
        <div>
          <div className="eyebrow mb-1 text-forest-900/45">{PRODUCT_TYPES[p.type] ?? p.type}</div>
          <Link href={`/product/${p.slug}`} className="font-display text-[21px] leading-tight">{p.name}</Link>
        </div>
        <div className="shrink-0 pt-4 text-right text-[15px]">
          <div>{rs(p.price)}</div>
          {p.comparePrice && p.comparePrice > p.price && <div className="text-xs text-forest-900/40 line-through">{rs(p.comparePrice)}</div>}
        </div>
      </div>
    </motion.div>
  );
}

export function ProductGrid({ products }: { products: CardProduct[] }) {
  if (!products.length)
    return <p className="py-24 text-center font-display text-2xl italic text-forest-900/50">Nothing here just yet — new pieces are coming soon.</p>;
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
      {products.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
    </div>
  );
}
