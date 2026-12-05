"use client";
import { useState } from "react";
import { Star } from "lucide-react";

type Review = { id: string; name: string; rating: number; text: string; when: string };

function Stars({ n, className = "h-3.5 w-3.5" }: { n: number; className?: string }) {
  return (
    <span className="flex gap-0.5 text-forest-900" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`${className} ${i < n ? "fill-current" : "opacity-20"}`} strokeWidth={1.2} />)}
    </span>
  );
}

function ReviewCard({ r }: { r: Review }) {
  const [open, setOpen] = useState(false);
  const long = r.text.length > 260;
  return (
    <figure className="flex flex-col border-t border-forest-900/15 pt-6">
      <Stars n={r.rating} />
      <blockquote className={`mt-4 font-display text-[20px] leading-snug ${long && !open ? "line-clamp-5" : ""}`}>&ldquo;{r.text}&rdquo;</blockquote>
      {long && (
        <button onClick={() => setOpen((o) => !o)} className="mt-2 self-start text-[13px] underline underline-offset-2">{open ? "Show less" : "Read more"}</button>
      )}
      <figcaption className="mt-5 text-[13px] text-stone-500">
        <span className="text-forest-900">{r.name}</span>{r.when ? ` · ${r.when}` : ""}
      </figcaption>
    </figure>
  );
}

type Photo = { id: string; image: string; caption: string };

/** Little polaroids of happy customers, in a row that slides sideways. */
function PhotoWall({ photos }: { photos: Photo[] }) {
  const tilt = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3", "-rotate-2", "rotate-1"];
  return (
    <div className="mb-12">
      <div className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pt-2 pb-4 [scrollbar-width:none] md:justify-center [&::-webkit-scrollbar]:hidden">
        {photos.map((p, i) => (
          <figure key={p.id} className={`w-[132px] shrink-0 snap-start bg-white p-2 pb-1 shadow-[0_6px_14px_-6px_rgba(27,42,34,0.35)] md:w-[150px] ${tilt[i % tilt.length]}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt={p.caption || "A happy The Bouquets customer"} loading="lazy" className="aspect-square w-full object-cover" />
            <figcaption className="h-7 truncate pt-1 text-center font-script text-[19px] leading-6 text-rose-700">{p.caption || "with love"}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

/** Phool stamps and refer-a-friend, kept small under the reviews. */
function Perks({ stamps, reward, referral }: { stamps: number; reward: string; referral: number }) {
  if (!stamps && !referral) return null;
  return (
    <div className={`mx-auto mt-14 grid max-w-4xl gap-3 ${stamps && referral ? "md:grid-cols-2" : ""}`}>
      {stamps > 0 && (
        <div className="flex items-center gap-4 border border-dashed border-rose-700/40 bg-blush-100 px-5 py-4">
          <div className="flex shrink-0 -space-x-1.5" aria-hidden>
            {Array.from({ length: Math.min(stamps, 5) }).map((_, i) => (
              <span key={i} className="grid h-7 w-7 place-items-center rounded-full border border-rose-700/40 bg-white text-[13px]">{i === Math.min(stamps, 5) - 1 ? "🎁" : "🌸"}</span>
            ))}
          </div>
          <p className="text-[14px] leading-snug"><b className="font-medium">Phool stamps.</b> Every order earns a stamp. Order {stamps} times and you get {reward}.</p>
        </div>
      )}
      {referral > 0 && (
        <div className="flex items-center gap-4 border border-dashed border-forest-900/30 bg-cream-50 px-5 py-4">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[18px]" aria-hidden>💌</span>
          <p className="text-[14px] leading-snug"><b className="font-medium">Bring a friend.</b> Share your code from your order page. They get Rs {referral.toLocaleString("en-US")} off, and so do you.</p>
        </div>
      )}
    </div>
  );
}

export default function Reviews({ reviews, url, rating, count, photos = [], stamps = 0, reward = "", referral = 0 }: {
  reviews: Review[]; url: string; rating: string; count: string;
  photos?: Photo[]; stamps?: number; reward?: string; referral?: number;
}) {
  const [shown, setShown] = useState(2);
  const avg = rating && !isNaN(Number(rating))
    ? Number(rating).toFixed(1)
    : reviews.length ? (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1) : "";
  return (
    <div>
      <div className="mb-12 flex flex-col items-center text-center">
        {avg && (
          <div className="flex items-center gap-3">
            <span className="font-display text-[44px] leading-none">{avg}</span>
            <span className="text-left">
              <Stars n={Math.round(Number(avg)) || 5} className="h-4 w-4" />
              <span className="mt-1 block text-[13px] text-stone-500">{count ? `${count} reviews on Google` : "Google reviews"}</span>
            </span>
          </div>
        )}
        {url && <a href={url} target="_blank" rel="noreferrer" className="mt-4 text-[12px] uppercase tracking-[0.14em] underline underline-offset-4">Read all reviews on Google</a>}
      </div>
      {photos.length > 0 && <PhotoWall photos={photos} />}
      {reviews.length > 0 && (
        <>
          <div className="mx-auto grid max-w-4xl gap-x-10 gap-y-12 md:grid-cols-2">
            {reviews.slice(0, shown).map((r) => <ReviewCard key={r.id} r={r} />)}
          </div>
          {reviews.length > shown && (
            <div className="mt-12 text-center"><button onClick={() => setShown((n) => n + 4)} className="btn-ghost">More reviews</button></div>
          )}
        </>
      )}
      <Perks stamps={stamps} reward={reward} referral={referral} />
    </div>
  );
}
