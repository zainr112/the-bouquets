"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import { useCart } from "@/lib/cart";
import { waLink, CATEGORIES } from "@/lib/format";
import Logo from "@/components/Logo";

type Occ = { name: string; slug: string; tagline: string };

const LINKS = [
  { href: "/trending", label: "Trending" },
  { href: "/shop", label: "Shop all" },
  { href: "/make-your-own", label: "Custom orders" },
];

/** A hover / tap menu in the desktop header. */
function Drop({ label, open, set, children }: { label: string; open: boolean; set: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <div className="relative" onMouseEnter={() => set(true)} onMouseLeave={() => set(false)}>
      <button className="flex items-center gap-1 py-7 uppercase tracking-[0.12em] hover:text-forest-600" onClick={() => set(!open)} aria-expanded={open}>
        {label} <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
      </button>
      {open && <div className="absolute left-0 top-full w-64 border border-line bg-cream-50 py-3 shadow-[0_12px_30px_-18px_rgba(0,0,0,0.25)]">{children}</div>}
    </div>
  );
}
const dropItem = "block px-5 py-2 text-[14px] normal-case tracking-normal hover:bg-cream-100";

export default function Header({ occasions, announcement, whatsapp }: { occasions: Occ[]; announcement: string; whatsapp: string }) {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const [occOpen, setOccOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setMenu(false); setOccOpen(false); setCatOpen(false); }, [path]);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menu]);

  const bag = (
    <button onClick={() => setOpen(true)} className="flex items-center gap-2 py-2 text-[13px] uppercase tracking-[0.12em]" aria-label={`Shopping bag, ${count} items`}>
      <span className="hidden sm:inline">Bag</span>
      <span className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[11px] tracking-normal ${count ? "bg-forest-900 text-cream-50" : "border border-forest-900/30"}`}>{count}</span>
    </button>
  );

  return (
    <>
      {announcement && (
        <div className="bg-forest-900 px-4 py-2.5 text-center text-[11px] uppercase tracking-[0.18em] text-cream-100/85">{announcement}</div>
      )}
      <header className={`sticky top-0 z-40 border-b bg-cream-100 transition-colors ${scrolled ? "border-line" : "border-transparent"}`}>
        <div className="container-x grid h-[68px] grid-cols-[1fr_auto_1fr] items-center md:h-[84px]">
          {/* left */}
          <div className="flex items-center">
            <button className="-ml-2 p-2 lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}>
              <Menu className="h-[22px] w-[22px]" strokeWidth={1.4} />
            </button>
            <nav className="hidden items-center gap-7 text-[13px] uppercase tracking-[0.12em] lg:flex">
              <Link href="/trending" className="hover:text-forest-600">Trending</Link>
              <Drop label="Categories" open={catOpen} set={setCatOpen}>
                {CATEGORIES.map((c) => <Link key={c.type} href={`/shop?type=${c.type}`} className={dropItem}>{c.label}</Link>)}
                <Link href="/shop" className={`${dropItem} mt-1 border-t border-line pt-3`}>Shop everything</Link>
              </Drop>
              <Drop label="Occasions" open={occOpen} set={setOccOpen}>
                {occasions.map((o) => <Link key={o.slug} href={`/occasions/${o.slug}`} className={dropItem}>{o.name}</Link>)}
              </Drop>
            </nav>
          </div>

          {/* logo */}
          <Link href="/" aria-label="The Bouquets, home"><Logo tone="green" className="h-[46px] md:h-[60px]" priority /></Link>

          {/* right */}
          <div className="flex items-center justify-end gap-6">
            <Link href="/make-your-own" className="hidden text-[13px] uppercase tracking-[0.12em] hover:text-forest-600 lg:block">Custom orders</Link>
            <a href={waLink(whatsapp, "Hi The Bouquets! ")} target="_blank" rel="noreferrer" className="hidden text-[13px] uppercase tracking-[0.12em] hover:text-forest-600 lg:block">WhatsApp</a>
            {bag}
          </div>
        </div>
      </header>

      {/* mobile menu */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menu ? "" : "pointer-events-none"}`} aria-hidden={!menu}>
        <div className={`absolute inset-0 bg-black/30 transition-opacity duration-300 ${menu ? "opacity-100" : "opacity-0"}`} onClick={() => setMenu(false)} />
        <div className={`absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-cream-50 transition-transform duration-300 ${menu ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex h-[68px] items-center justify-between border-b border-line px-5">
            <Logo tone="green" className="h-10" />
            <button onClick={() => setMenu(false)} aria-label="Close menu" className="-mr-2 p-2"><X className="h-5 w-5" strokeWidth={1.4} /></button>
          </div>
          <nav className="flex-1 overflow-y-auto px-5 py-4">
            {[{ href: "/", label: "Home" }, ...LINKS].map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMenu(false)} className="block border-b border-line py-4 font-display text-[26px] leading-none">{l.label}</Link>
            ))}
            <div className="eyebrow mt-8 mb-3 text-stone-500">Categories</div>
            <div className="grid grid-cols-2 gap-x-4">
              {CATEGORIES.map((c) => (
                <Link key={c.type} href={`/shop?type=${c.type}`} onClick={() => setMenu(false)} className="py-2 text-[15px]">{c.label}</Link>
              ))}
            </div>
            <div className="eyebrow mt-8 mb-3 text-stone-500">Occasions</div>
            <div className="grid grid-cols-2 gap-x-4">
              {occasions.map((o) => (
                <Link key={o.slug} href={`/occasions/${o.slug}`} onClick={() => setMenu(false)} className="py-2 text-[15px]">{o.name}</Link>
              ))}
            </div>
          </nav>
          <div className="border-t border-line p-5">
            <a href={waLink(whatsapp, "Hi The Bouquets! ")} target="_blank" rel="noreferrer" className="btn-ghost w-full py-3.5">Message us on WhatsApp</a>
          </div>
        </div>
      </div>
    </>
  );
}
