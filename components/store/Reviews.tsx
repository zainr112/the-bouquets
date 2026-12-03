"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Star } from "lucide-react";
import { Tape, Sparkle } from "./Doodles";

type Review = { id: string; name: string; rating: number; text: string; when: string };

const TILTS = [-1.5, 1.2, -0.8, 1.6, -1.2, 0.9];
const TAPES = ["rgba(211,223,207,0.9)", "rgba(201,169,110,0.55)", "rgba(216,207,230,0.9)", "rgba(233,195,192,0.9)"];
const AVATARS = ["#E9C3C0", "#D3DFCF", "#F3E1A6", "#D8CFE6", "#F1C9B7"];

function Stars({ n, className = "h-4 w-4", delay = 0 }: { n: number; className?: string; delay?: number }) {
  return (
    <span className="flex gap-0.5 text-gold-400" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.span key={i} initial={{ scale: 0, rotate: -90 }} whileInView={{ scale: 1, rotate: 0 }} viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 260, damping: 14, delay: delay + i * 0.07 }}>
          <Star className={`${className} ${i < n ? "fill-current" : "opacity-30"}`} strokeWidth={1.5} />
        </motion.span>
      ))}
    </span>
  );
}

function ReviewCard({ r, i }: { r: Review; i: number }) {
  const [open, setOpen] = useState(false);
  const long = r.text.length > 260;
  return (
    <div className="break-inside-avoid pt-4 pb-6 md:pb-8">
    <motion.figure
      className="relative rounded-2xl bg-cream-50 p-6 pt-8 shadow-[0_16px_36px_-22px_rgba(18,40,29,0.5)] md:mb-8"
      initial={{ opacity: 0, y: 40, rotate: TILTS[i % TILTS.length] * 3 }}
      whileInView={{ opacity: 1, y: 0, rotate: TILTS[i % TILTS.length] }}
      whileHover={{ rotate: 0, y: -6 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 100, damping: 14, delay: (i % 3) * 0.1 }}
    >
      <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-2" color={TAPES[i % TAPES.length]} />
      <span aria-hidden className="absolute -top-1 right-5 font-display text-7xl leading-none text-blush-300">&rdquo;</span>
      <Stars n={r.rating} delay={0.2} />
      <blockquote className={`mt-4 text-[15px] leading-relaxed text-forest-900/80 ${long && !open ? "line-clamp-6" : ""}`}>{r.text}</blockquote>
      {long && (
        <button onClick={() => setOpen((o) => !o)} className="mt-2 font-hand text-lg text-blush-500 hover:underline">
          {open ? "show less" : "read more…"}
        </button>
      )}
      <figcaption className="mt-5 flex items-center gap-3 border-t border-dashed border-forest-900/15 pt-4">
        <span className="grid h-10 w-10 place-items-center rounded-full font-display text-lg text-forest-900" style={{ backgroundColor: AVATARS[i % AVATARS.length] }}>
          {r.name.trim().charAt(0).toUpperCase()}
        </span>
        <span>
          <span className="block font-hand text-2xl leading-none text-forest-900">{r.name}</span>
          <span className="text-xs text-forest-900/50">Google review{r.when ? ` · ${r.when}` : ""}</span>
        </span>
      </figcaption>
    </motion.figure>
    </div>
  );
}

export default function Reviews({ reviews, url, rating, count }: { reviews: Review[]; url: string; rating: string; count: string }) {
  const [shown, setShown] = useState(6);
  const avg = rating || (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1);
  return (
    <div>
      {/* rating summary */}
      <motion.div
        className="relative mx-auto mb-14 flex w-fit flex-col items-center gap-4 rounded-[28px] bg-cream-50 px-8 py-6 text-center shadow-[0_18px_40px_-24px_rgba(18,40,29,0.5)] sm:flex-row sm:gap-6 sm:text-left"
        initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 120, damping: 14 }}
      >
        <Sparkle className="absolute -top-3 -left-3 h-6 w-6 text-gold-400" />
        <div className="font-display text-6xl leading-none text-forest-900">{avg}</div>
        <div>
          <Stars n={Math.round(Number(avg)) || 5} className="h-5 w-5" delay={0.3} />
          <div className="mt-1 text-sm text-forest-900/65">{count ? `from ${count} reviews on Google` : "on Google"}</div>
        </div>
        {url && (
          <a href={url} target="_blank" rel="noreferrer" className="btn-primary px-5 py-2.5 sm:ml-2">Read them all on Google</a>
        )}
      </motion.div>

      <div className="-mt-4 columns-1 gap-6 sm:columns-2 md:gap-8 lg:columns-3">
        <AnimatePresence>
          {reviews.slice(0, shown).map((r, i) => <ReviewCard key={r.id} r={r} i={i} />)}
        </AnimatePresence>
      </div>
      {reviews.length > shown && (
        <div className="mt-4 text-center">
          <button onClick={() => setShown((n) => n + 6)} className="btn-ghost">More kind words</button>
        </div>
      )}
    </div>
  );
}
