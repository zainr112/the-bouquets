import Link from "next/link";
import Logo from "@/components/Logo";
import { waLink } from "@/lib/format";
import { Scallop } from "./Doodles";
import { COLLECTIONS } from "@/lib/collections";
import NewsletterSignup from "./NewsletterSignup";

type Occ = { name: string; slug: string };

export default function Footer({ occasions, whatsapp, instagram }: { occasions: Occ[]; whatsapp: string; instagram: string }) {
  const col = "space-y-2.5 text-[14px] text-cream-100/70";
  const head = "eyebrow mb-5 text-cream-100/45";
  return (
    <footer className="relative bg-forest-900 text-cream-100">
      <Scallop color="var(--color-forest-900)" className="absolute inset-x-0 -top-[10px] rotate-180" />
      <div className="border-b border-cream-100/10">
        <div className="container-x py-12 lg:py-14"><NewsletterSignup /></div>
      </div>
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1fr] lg:py-20">
        <div>
          <Logo tone="light" className="h-16" />
          <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-cream-100/60">
            Flowers, cakes and gifts, made to order in Lahore.
          </p>
          <p className="mt-3 font-script text-[30px] leading-none text-blush-300">made with love, by Eeman</p>
        </div>
        <div>
          <div className={head}>Shop</div>
          <ul className={col}>
            <li><Link href="/shop" className="hover:text-cream-50">All products</Link></li>
            <li><Link href="/trending" className="hover:text-cream-50">Trending</Link></li>
            <li><Link href="/make-your-own" className="hover:text-cream-50">Custom orders</Link></li>
            <li><Link href="/delivery#stores" className="hover:text-cream-50">Buy in store</Link></li>
          </ul>
        </div>
        <div>
          <div className={head}>Occasions</div>
          <ul className={col}>
            {occasions.map((o) => (
              <li key={o.slug}><Link href={`/occasions/${o.slug}`} className="hover:text-cream-50">{o.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <div className={head}>Contact</div>
          <ul className={col}>
            <li><a href={waLink(whatsapp, "Hi The Bouquets! ")} target="_blank" rel="noreferrer" className="hover:text-cream-50">WhatsApp {whatsapp}</a></li>
            <li><a href={`https://instagram.com/${instagram}`} target="_blank" rel="noreferrer" className="hover:text-cream-50">Instagram @{instagram}</a></li>
            <li><Link href="/delivery" className="hover:text-cream-50">Delivery &amp; FAQ</Link></li>
            <li><Link href="/policies#returns" className="hover:text-cream-50">Returns &amp; refunds</Link></li>
            <li><Link href="/policies" className="hover:text-cream-50">Policies &amp; privacy</Link></li>
          </ul>
        </div>
        <div>
          <div className={head}>Popular in Lahore</div>
          <ul className={col}>
            {COLLECTIONS.map((c) => (
              <li key={c.slug}><Link href={`/lahore/${c.slug}`} className="hover:text-cream-50">{c.title.replace(/ in$/, "")}</Link></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-cream-100/10">
        <div className="container-x flex flex-col gap-2 py-6 text-[12px] text-cream-100/45 sm:flex-row sm:justify-between">
          <span>&copy; {new Date().getFullYear()} The Bouquets, Lahore</span>
          <span>Delivery within Lahore · Made by hand</span>
        </div>
      </div>
    </footer>
  );
}
