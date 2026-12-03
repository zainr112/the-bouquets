"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { ExternalLink, Star } from "lucide-react";

type Review = { id: string; name: string; rating: number; text: string; when: string };

const AVATARS = ["#E9C3C0", "#D3DFCF", "#F3E1A6", "#D8CFE6", "#F1C9B7"];

function Stars({ n, className = "h-4 w-4" }: { n: number; className?: string }) {
  return (
    <span className="flex gap-0.5 text-gold-500" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`${className} ${i < n ? "fill-current" : "opacity-25"}`} strokeWidth={1.5} />)}
    </span>
  );
}

function ReviewCard({ r, i }: { r: Review; i: number }) {
  const [open, setOpen] = useState(false);
  const long = r.text.length > 240;
  return (
    <motion.figure
      className="mb-4 break-inside-avoid rounded-2xl border border-forest-900/10 bg-white p-6 md:mb-5"
      initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: (i % 3) * 0.06, ease: [0.22, 1, 0.36, 1] }}
    >
      <figcaption className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full text-sm font-semibold text-forest-900" style={{ backgroundColor: AVATARS[i % AVATARS.length] }}>
          {r.name.trim().charAt(0).toUpperCase()}
        </span>
        <span className="flex-1">
          <span className="block text-[15px] font-medium leading-tight">{r.name}</span>
          <span className="text-xs text-forest-900/50">{r.when || "Google review"}</span>
        </span>
      </figcaption>
      <div className="mt-4"><Stars n={r.rating} /></div>
      <blockquote className={`mt-2.5 text-[15px] leading-relaxed text-forest-900/80 ${long && !open ? "line-clamp-5" : ""}`}>{r.text}</blockquote>
      {long && (
        <button onClick={() => setOpen((o) => !o)} className="mt-1.5 text-sm font-medium text-forest-700 hover:underline">
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </motion.figure>
  );
}

export default function Reviews({ reviews, url, rating, count }: { reviews: Review[]; url: string; rating: string; count: string }) {
  const [shown, setShown] = useState(6);
  const avg = rating && !isNaN(Number(rating))
    ? Number(rating).toFixed(1)
    : reviews.length ? (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1) : "5.0";
  return (
    <div className="grid gap-8 lg:grid-cols-[300px_1fr] lg:gap-12">
      <div>
        <div className="rounded-2xl border border-forest-900/10 bg-white p-6 lg:sticky lg:top-24">
          <div className="text-sm font-medium text-forest-900/60">Google rating</div>
          <div className="mt-2 flex items-end gap-3">
            <span className="font-display text-6xl leading-none">{avg}</span>
            <span className="pb-1.5"><Stars n={Math.round(Number(avg)) || 5} className="h-5 w-5" /></span>
          </div>
          {count && <div className="mt-2 text-sm text-forest-900/60">Based on {count} reviews</div>}
          {url && (
            <a href={url} target="_blank" rel="noreferrer" className="btn-primary mt-5 w-full">
              Read all reviews <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          {url && (
            <a href={url} target="_blank" rel="noreferrer" className="mt-2 block text-center text-sm text-forest-700 hover:underline">Write a review</a>
          )}
        </div>
      </div>

      {reviews.length > 0 ? (
        <div>
          <div className="columns-1 gap-4 md:columns-2 md:gap-5">
            {reviews.slice(0, shown).map((r, i) => <ReviewCard key={r.id} r={r} i={i} />)}
          </div>
          {reviews.length > shown && (
            <button onClick={() => setShown((n) => n + 6)} className="btn-ghost mt-2">Show more reviews</button>
          )}
        </div>
      ) : (
        <div className="flex flex-col justify-center rounded-2xl border border-dashed border-forest-900/15 p-8 text-forest-900/65">
          <p className="max-w-md">Our customers have left {count || "lots of"} reviews on Google. Have a read before you order, or leave one after your delivery.</p>
        </div>
      )}
    </div>
  );
}
