"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useSaved } from "@/lib/saved";
import { ProductGrid, type CardProduct } from "@/components/store/ProductCard";
import { savedCards } from "./actions";

export default function Saved() {
  const { ids } = useSaved();
  const [cards, setCards] = useState<CardProduct[] | null>(null);
  const key = ids.join(",");
  useEffect(() => { let live = true; void savedCards(ids).then((c) => { if (live) setCards(c); }); return () => { live = false; }; }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="container-x pt-8 pb-24 md:pt-12">
      <div className="eyebrow text-gold-500">Saved for later</div>
      <h1 className="mt-2.5 mb-8 text-[40px] leading-[1.02] md:text-[56px]">Your <em className="text-wine-800">favourites</em></h1>
      {cards === null ? <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-[20px] bg-cream-200" />)}</div>
        : cards.length ? <ProductGrid products={cards} /> : (
          <div className="rounded-[22px] bg-white py-16 text-center">
            <Heart className="mx-auto h-8 w-8 text-wine-800" strokeWidth={1.4} />
            <p className="mt-3 font-display text-[26px]">Nothing saved yet</p>
            <p className="mt-1 text-[14px] text-stone-500">Tap the heart on anything you love and it waits for you here.</p>
            <Link href="/shop" className="btn-primary mt-6 px-8 py-3.5">Browse the shop</Link>
          </div>
        )}
    </section>
  );
}
