"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ChevronDown, Heart } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useSaved } from "@/lib/saved";
import { waLink, CATEGORIES } from "@/lib/format";
import Logo from "@/components/Logo";

type Occ = { name: string; slug: string; tagline: string };

const LINKS = [
  { href: "/shop", label: "Shop all" },
  { href: "/shop?type=FAVOURS", label: "Favours" },
  { href: "/make-your-own", label: "Custom orders" },
];

/** A hover / tap menu in the desktop header. */
function Drop({ label, open, set, children }: { label: string; open: boolean; set: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <div className="relative" onMouseEnter={() => set(true)} onMouseLeave={() => set(false)}>
      <button className="tb-navlink flex items-center gap-1 py-5" onClick={() => set(!open)} aria-expanded={open}>
        {label} <ChevronDown className="h-3 w-3" strokeWidth={1.5} />
      </button>
      {open && <div className="absolute left-1/2 top-full w-64 -translate-x-1/2 border border-line bg-cream-50 py-3 text-forest-900 shadow-[0_12px_30px_-18px_rgba(0,0,0,0.25)]">{children}</div>}
    </div>
  );
}
const dropItem = "block px-5 py-2 text-[14px] normal-case tracking-normal hover:bg-cream-100";

export default function Header({ occasions, announcement, whatsapp }: { occasions: Occ[]; announcement: string; whatsapp: string }) {
  const { count, setOpen } = useCart();
  const saved = useSaved();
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

  return (
    <>
      {announcement && path !== "/" && (
        <div className="bg-forest-900 px-4 py-2.5 text-center text-[11px] uppercase tracking-[0.18em] text-cream-100/85">{announcement}</div>
      )}
      {/* One slim row: logo, links, bag. Over the home page shop front it takes on the time of day (see .tb-header in globals.css). */}
      <header className={`tb-header sticky top-0 z-40 border-b ${scrolled ? "border-line" : "border-transparent"}`}>
        <div className="container-x flex h-[56px] items-center justify-between gap-4 md:h-[60px]">
          <Link href="/" aria-label="The Bouquets, home" className="relative shrink-0">
            <Logo tone="green" className="tb-logo-day h-[38px] md:h-[42px]" priority />
            <span className="tb-logo-night absolute inset-0"><Logo tone="light" className="h-[38px] md:h-[42px]" /></span>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
            <Drop label="Categories" open={catOpen} set={setCatOpen}>
              {CATEGORIES.map((c) => <Link key={c.type} href={`/shop?type=${c.type}`} className={dropItem}>{c.label}</Link>)}
              <Link href="/shop" className={`${dropItem} mt-1 border-t border-line pt-3`}>Shop everything</Link>
            </Drop>
            <Drop label="Occasions" open={occOpen} set={setOccOpen}>
              {occasions.map((o) => <Link key={o.slug} href={`/occasions/${o.slug}`} className={dropItem}>{o.name}</Link>)}
            </Drop>
            <Link href="/shop?type=FAVOURS" className="tb-navlink flex items-center gap-1.5 py-5">
              Favours <span className="rounded-full bg-wine-800 px-1.5 py-0.5 text-[9px] leading-none tracking-[0.12em] text-cream-50">NEW</span>
            </Link>
            <Link href="/make-your-own" className="tb-navlink py-5">Custom orders</Link>
            <a href={waLink(whatsapp, "Hi The Bouquets! ")} target="_blank" rel="noreferrer" className="tb-navlink py-5">WhatsApp</a>
          </nav>

          <div className="flex shrink-0 items-center gap-1">
            <Link href="/saved" aria-label={`Saved${saved.ids.length ? `, ${saved.ids.length} items` : ""}`} className="tb-navlink relative grid h-[34px] w-[34px] place-items-center rounded-full">
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} fill={saved.ids.length ? "currentColor" : "none"} />
            </Link>
            <button data-bag onClick={() => setOpen(true)} aria-label={`Shopping bag, ${count} items`}
              className={`tb-bag grid h-[34px] min-w-[34px] place-items-center rounded-full px-2 text-[12px] ${count ? "tb-bag-full" : ""}`}>{count}</button>
            <button className="-mr-2 p-2 lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}>
              <Menu className="h-[22px] w-[22px]" strokeWidth={1.4} />
            </button>
          </div>
        </div>
      </header>

      {/* mobile menu */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menu ? "" : "pointer-events-none"}`} aria-hidden={!menu}>
        <div className={`absolute inset-0 bg-black/30 transition-opacity duration-300 ${menu ? "opacity-100" : "opacity-0"}`} onClick={() => setMenu(false)} />
        <div className={`absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col bg-cream-50 transition-transform duration-300 ${menu ? "translate-x-0" : "translate-x-full"}`}>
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
