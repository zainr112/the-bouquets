/* Reviews on a product page: reviews and customer photos for this product, or, while it has none,
   a few reviews of the shop (clearly labelled as such). */
import { Star } from "lucide-react";

export type PR = { id: string; name: string; rating: number; text: string; when: string; photo: string };
export type PP = { id: string; image: string; caption: string };

export function Stars({ n, className = "h-4 w-4" }: { n: number; className?: string }) {
  return (
    <span className="inline-flex gap-0.5 text-gold-500" aria-label={`${n.toFixed(1)} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className="relative">
          <Star className={`${className} text-forest-900/15`} strokeWidth={1.2} />
          <span className="absolute inset-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, n - i)) * 100}%` }}>
            <Star className={`${className} fill-current`} strokeWidth={1.2} />
          </span>
        </span>
      ))}
    </span>
  );
}

export default function ProductReviews({ reviews, photos, shop, google }: {
  reviews: PR[]; photos: PP[]; shop: PR[]; google: { url: string; rating: string; count: string };
}) {
  const own = reviews.length > 0;
  const list = own ? reviews : shop;
  if (!list.length && !photos.length) return null;
  const avg = own ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 0;
  return (
    <section id="reviews" className="scroll-mt-28 border-t border-line">
      <div className="container-x section-y">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[30px] md:text-[40px]">{own ? "Reviews" : "What customers say about us"}</h2>
            {own ? (
              <div className="mt-2 flex items-center gap-2 text-[15px]"><Stars n={avg} /> <span>{avg.toFixed(1)}</span><span className="text-stone-500">· {reviews.length} review{reviews.length > 1 ? "s" : ""} of this design</span></div>
            ) : (
              <p className="mt-2 text-[14px] text-stone-500">No reviews of this design yet, so here is what people say about The Bouquets.</p>
            )}
          </div>
          {google.url && (
            <a href={google.url} target="_blank" rel="noreferrer" className="text-[13px] underline underline-offset-4">
              {google.rating ? `${google.rating} ★ on Google${google.count ? ` (${google.count})` : ""}` : "Read our Google reviews"}
            </a>
          )}
        </div>
        {photos.length > 0 && (
          <div className="-mx-5 mb-10 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {photos.map((p) => (
              <figure key={p.id} className="w-[150px] shrink-0 snap-start md:w-[180px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={p.caption || "A customer's order"} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                {p.caption && <figcaption className="mt-1.5 truncate text-[12px] text-stone-500">{p.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => (
            <figure key={r.id} className="border-t border-forest-900/15 pt-5">
              <Stars n={r.rating} className="h-3.5 w-3.5" />
              <blockquote className="mt-3 text-[16px] leading-relaxed text-forest-900/85">&ldquo;{r.text}&rdquo;</blockquote>
              {r.photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.photo} alt={`Photo from ${r.name}`} loading="lazy" className="mt-4 aspect-[4/5] w-28 object-cover" />
              )}
              <figcaption className="mt-3 text-[13px] text-stone-500"><span className="text-forest-900">{r.name}</span>{r.when ? ` · ${r.when}` : ""}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
