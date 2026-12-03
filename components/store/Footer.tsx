import Link from "next/link";
import { InstagramIcon, WhatsAppIcon } from "./icons";
import { Wordmark } from "./Header";
import { waLink } from "@/lib/format";

export default function Footer({ occasions, whatsapp, instagram }: { occasions: { name: string; slug: string }[]; whatsapp: string; instagram: string }) {
  return (
    <footer className="relative overflow-hidden bg-forest-900 text-cream-100">
      <div className="mx-auto max-w-7xl px-5 pt-20 pb-10 md:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="w-fit [&_img]:h-20 md:[&_img]:h-24"><Wordmark light /></div>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-cream-100/65">
              Bouquets, cakes, baskets and keepsake boxes, made by hand in Lahore and delivered with a note in your words.
            </p>
            <div className="mt-6 flex gap-3">
              <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noreferrer" className="rounded-full border border-cream-100/20 p-2.5 transition hover:bg-cream-100 hover:text-forest-900" aria-label="Instagram"><InstagramIcon className="h-4 w-4" /></a>
              <a href={waLink(whatsapp, "Hi The Bouquets! ")} target="_blank" rel="noreferrer" className="rounded-full border border-cream-100/20 p-2.5 transition hover:bg-cream-100 hover:text-forest-900" aria-label="WhatsApp"><WhatsAppIcon className="h-4 w-4" /></a>
            </div>
          </div>
          <div>
            <div className="eyebrow mb-4 text-cream-100/45">Shop</div>
            <ul className="space-y-2.5 text-sm text-cream-100/80">
              <li><Link className="link-underline" href="/shop">All products</Link></li>
              <li><Link className="link-underline" href="/trending">Trending now</Link></li>
              <li><Link className="link-underline" href="/make-your-own">Make your own</Link></li>
              <li><Link className="link-underline" href="/#stores">Find us in store</Link></li>
            </ul>
          </div>
          <div>
            <div className="eyebrow mb-4 text-cream-100/45">Occasions</div>
            <ul className="space-y-2.5 text-sm text-cream-100/80">
              {occasions.slice(0, 6).map((o) => <li key={o.slug}><Link className="link-underline" href={`/occasions/${o.slug}`}>{o.name}</Link></li>)}
            </ul>
          </div>
          <div>
            <div className="eyebrow mb-4 text-cream-100/45">Delivery</div>
            <p className="text-sm leading-relaxed text-cream-100/80">We deliver across Lahore only. Same-day on orders placed before 2 pm, subject to availability.</p>
          </div>
        </div>
        <div className="pointer-events-none mt-20 select-none text-center font-display text-[15vw] leading-[0.75] tracking-tight text-cream-100/[0.06] md:text-[11vw]">The Bouquets</div>
        <div className="mt-6 flex flex-col justify-between gap-2 border-t border-cream-100/10 pt-6 text-xs text-cream-100/45 md:flex-row">
          <span>© {new Date().getFullYear()} The Bouquets, Lahore</span>
          <span>Made with petals &amp; patience</span>
        </div>
      </div>
    </footer>
  );
}
