"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Clock, Star, Store } from "lucide-react";
import ProductArt from "./ProductArt";
import { WhatsAppIcon } from "./icons";
import { waLink } from "@/lib/format";

const ease = [0.22, 1, 0.36, 1] as const;
const fade = (delay: number) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay, ease } });

export default function Hero({ whatsapp, rating, reviewCount, reviewsUrl, hasStores }: {
  whatsapp: string; rating: string; reviewCount: string; reviewsUrl: string; hasStores: boolean;
}) {
  const ratingLine = rating ? `${Number(rating).toFixed(1)} on Google${reviewCount ? ` · ${reviewCount} reviews` : ""}` : "";

  return (
    <section className="overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-12 md:px-8 lg:grid-cols-[1.1fr_1fr] lg:py-20">
        <div>
          {ratingLine && (
            <motion.a {...fade(0)} href={reviewsUrl || "#reviews"} target={reviewsUrl ? "_blank" : undefined} rel="noreferrer"
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-forest-900/10 bg-cream-50 px-3.5 py-1.5 text-[13px] text-forest-900/75 transition hover:border-forest-900/30">
              <span className="flex text-gold-500">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}</span>
              {ratingLine}
            </motion.a>
          )}

          <motion.h1 {...fade(0.05)} className="text-[clamp(2.6rem,5.6vw,4.6rem)] leading-[1.02] text-forest-900">
            Custom bouquets, cakes &amp; gift boxes, <span className="italic text-rose-700">delivered across Lahore.</span>
          </motion.h1>

          <motion.p {...fade(0.15)} className="mt-6 max-w-lg text-[17px] leading-relaxed text-forest-900/70">
            Made to order in Lahore and delivered the same day when you order before 2 pm. Pick something from the shop, or send us your idea on WhatsApp and we&rsquo;ll make it for you.
          </motion.p>

          <motion.div {...fade(0.25)} className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary group px-7 py-4">
              Shop now <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <a href={waLink(whatsapp, "Hi! I'd like to place an order.")} target="_blank" rel="noreferrer" className="btn-ghost px-7 py-4">
              <WhatsAppIcon className="h-4 w-4" /> Order on WhatsApp
            </a>
          </motion.div>

          <motion.p {...fade(0.35)} className="mt-6 text-[13px] text-forest-900/55">
            Cash on delivery &nbsp;·&nbsp; Bank transfer &nbsp;·&nbsp; Free handwritten card
          </motion.p>
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.1 }} className="relative">
          <div aria-hidden className="absolute -top-6 -right-4 h-36 w-36 rounded-full bg-butter-200 md:h-48 md:w-48" />
          <div aria-hidden className="absolute -bottom-6 -left-5 h-28 w-28 rounded-full bg-sage-200 md:h-36 md:w-36" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] sm:mx-auto sm:max-w-md lg:max-w-none">
            <ProductArt type="BOUQUET" seed="Blush Garden Bouquet" className="h-full w-full" />
          </div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5, ease }}
            className="absolute bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-cream-50/95 px-4 py-3 shadow-lg backdrop-blur sm:left-[calc(50%-14rem+1.25rem)] lg:left-5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-blush-200 text-rose-700"><Clock className="h-4 w-4" /></span>
            <span className="text-sm leading-tight"><span className="block font-medium">Order by 2 pm</span><span className="text-forest-900/60">delivered today</span></span>
          </motion.div>
          {hasStores && (
            <motion.a href="#stores" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.65, ease }}
              className="absolute top-5 right-5 flex items-center gap-2 rounded-full bg-cream-50/95 px-3.5 py-2 text-[13px] shadow-lg backdrop-blur transition hover:bg-white sm:right-[calc(50%-14rem+1.25rem)] lg:right-5">
              <Store className="h-4 w-4 text-forest-700" /> Also at Cake A Lot
            </motion.a>
          )}
        </motion.div>
      </div>
    </section>
  );
}
