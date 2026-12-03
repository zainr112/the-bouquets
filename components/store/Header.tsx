"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ShoppingBag, Menu, X, ChevronDown } from "lucide-react";
import { useCart } from "@/lib/cart";
import { WhatsAppIcon } from "./icons";
import { waLink } from "@/lib/format";

type Occ = { name: string; slug: string; tagline: string };

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className={`flex flex-col items-center leading-none ${light ? "text-cream-100" : "text-forest-900"}`}>
      <span className="font-display text-[13px] italic tracking-[0.2em] opacity-70">the</span>
      <span className="font-display text-[28px] font-medium tracking-[0.06em] md:text-[32px]">Bouquets</span>
    </span>
  );
}

export default function Header({ occasions, announcement, whatsapp }: { occasions: Occ[]; announcement: string; whatsapp: string }) {
  const { count, setOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [occOpen, setOccOpen] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setMenu(false); setOccOpen(false); }, [path]);

  const links = [
    { href: "/shop", label: "Shop all" },
    { href: "/trending", label: "Trending" },
    { href: "/make-your-own", label: "Make your own" },
  ];

  return (
    <>
      <div className="bg-forest-900 py-2 text-center text-[12px] tracking-wide text-cream-200">
        <span className="opacity-90">{announcement}</span>
      </div>
      <header
        className={`sticky top-0 z-40 transition-all duration-500 ${
          scrolled ? "bg-cream-100/85 shadow-[0_1px_0_rgba(18,40,29,0.08)] backdrop-blur-xl" : "bg-cream-100"
        }`}
      >
        <div className={`mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-5 transition-all duration-500 md:px-8 ${scrolled ? "h-16" : "h-20"}`}>
          <nav className="hidden items-center gap-8 text-[14px] lg:flex">
            <div className="relative" onMouseEnter={() => setOccOpen(true)} onMouseLeave={() => setOccOpen(false)}>
              <button className="flex items-center gap-1 py-6" onClick={() => setOccOpen((o) => !o)}>
                Occasions <ChevronDown className={`h-3.5 w-3.5 transition ${occOpen ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {occOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.25 }}
                    className="absolute left-0 top-full w-[520px] rounded-2xl border border-forest-900/10 bg-cream-50 p-3 shadow-2xl shadow-forest-900/10"
                  >
                    <div className="grid grid-cols-2 gap-1">
                      {occasions.map((o) => (
                        <Link key={o.slug} href={`/occasions/${o.slug}`} className="group rounded-xl px-4 py-3 transition hover:bg-sage-100">
                          <div className="font-display text-lg leading-tight">{o.name}</div>
                          <div className="line-clamp-1 text-xs text-forest-900/55">{o.tagline}</div>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {links.map((l) => (
              <Link key={l.href} href={l.href} className={`link-underline py-1 ${path === l.href ? "bg-[length:100%_1px]" : ""}`}>
                {l.label}
              </Link>
            ))}
          </nav>
          <button className="lg:hidden" aria-label="Menu" onClick={() => setMenu(true)}>
            <Menu className="h-6 w-6" strokeWidth={1.5} />
          </button>

          <Link href="/" aria-label="The Bouquets home"><Wordmark /></Link>

          <div className="flex items-center justify-end gap-2 md:gap-4">
            <a href={waLink(whatsapp, "Hi The Bouquets! ")} target="_blank" rel="noreferrer"
              className="hidden items-center gap-2 rounded-full border border-forest-900/15 px-4 py-2 text-[13px] transition hover:border-forest-900 md:flex">
              <WhatsAppIcon className="h-4 w-4" /> Chat with us
            </a>
            <button onClick={() => setOpen(true)} className="relative rounded-full p-2 transition hover:bg-forest-900/5" aria-label="Open cart">
              <ShoppingBag className="h-[22px] w-[22px]" strokeWidth={1.5} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span key={count} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-blush-500 px-1 text-[10px] font-semibold text-white">
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-50 flex flex-col bg-forest-900 text-cream-100"
            initial={{ clipPath: "circle(0% at 24px 24px)" }} animate={{ clipPath: "circle(150% at 24px 24px)" }}
            exit={{ clipPath: "circle(0% at 24px 24px)" }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
            <div className="flex h-20 items-center justify-between px-5">
              <Wordmark light />
              <button onClick={() => setMenu(false)} aria-label="Close"><X className="h-7 w-7" strokeWidth={1.3} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 pb-10">
              {[{ href: "/", label: "Home" }, ...links].map((l, i) => (
                <motion.div key={l.href} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.06 }}>
                  <Link href={l.href} className="block border-b border-cream-100/10 py-4 font-display text-4xl">{l.label}</Link>
                </motion.div>
              ))}
              <div className="eyebrow mt-8 mb-3 text-cream-100/50">Occasions</div>
              <div className="flex flex-wrap gap-2">
                {occasions.map((o) => (
                  <Link key={o.slug} href={`/occasions/${o.slug}`} className="rounded-full border border-cream-100/20 px-4 py-2 text-sm">{o.name}</Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
