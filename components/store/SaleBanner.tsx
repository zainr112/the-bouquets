"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { X, Copy, Check } from "lucide-react";
import { Bloom, BowDoodle } from "@/components/store/Doodles";
import { cameFromInstagram, forVisitor } from "@/components/store/audience";

export type BannerData = { id: string; title: string; subtitle: string; code: string; link: string; theme: string };

export const BANNER_THEMES: Record<string, { label: string; bg: string; text: string; petal: string; center: string; stroke: string; chip: string; heading?: string }> = {
  blush: { label: "Blush pink", bg: "bg-blush-200", text: "text-forest-900", petal: "#fbefec", center: "#e7b75f", stroke: "#c98482", chip: "border-rose-800/40 bg-white/70" },
  butter: { label: "Butter yellow", bg: "bg-butter-200", text: "text-forest-900", petal: "#fff9e6", center: "#e7a85f", stroke: "#c9a24a", chip: "border-forest-900/30 bg-white/70" },
  lilac: { label: "Lilac", bg: "bg-lilac-200", text: "text-forest-900", petal: "#f6f2fb", center: "#e7b75f", stroke: "#9d8bbf", chip: "border-forest-900/30 bg-white/70" },
  sage: { label: "Sage green", bg: "bg-sage-200", text: "text-forest-900", petal: "#fbefec", center: "#e7b75f", stroke: "#7c9a83", chip: "border-forest-900/30 bg-white/70" },
  peach: { label: "Peach", bg: "bg-peach-200", text: "text-forest-900", petal: "#fdf1ea", center: "#e7b75f", stroke: "#cf8a6d", chip: "border-forest-900/30 bg-white/70" },
  flex: { label: "Local flex (bright pink and yellow, for sales)", bg: "bg-[linear-gradient(100deg,#c8006a,#ff1f5a_50%,#ff6a00)]", text: "text-white", petal: "#ffe600", center: "#ff1f5a", stroke: "#6d0034",
    chip: "border-[#6d0034]/40 bg-[#ffe600] text-[#b0004f] font-semibold", heading: "font-sans font-black uppercase italic tracking-tight [text-shadow:2px_2px_0_#6d0034]" },
  forest: { label: "Deep green", bg: "bg-forest-800", text: "text-cream-50", petal: "#f3dcd8", center: "#e7b75f", stroke: "#e9c3c0", chip: "border-cream-50/40 bg-cream-50/10" },
};

/** One banner. Used in the store and as the live preview in the admin. */
export function BannerCard({ b, onClose, preview = false }: { b: BannerData; onClose?: () => void; preview?: boolean }) {
  const t = BANNER_THEMES[b.theme] ?? BANNER_THEMES.blush;
  const [copied, setCopied] = useState(false);
  const copy = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    navigator.clipboard?.writeText(b.code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => {});
  };
  const inner = (
    <div className="container-x relative flex flex-wrap items-center justify-center gap-x-5 gap-y-2 py-3.5 pr-10 text-center md:py-4">
      <Bloom className="tb-banner-bloom hidden h-8 w-8 shrink-0 sm:block" petal={t.petal} center={t.center} stroke={t.stroke} />
      <div className="min-w-0">
        <span className={`${t.heading ?? "font-display"} text-[22px] leading-tight md:text-[26px]`}>{b.title}</span>
        {b.subtitle && <span className="block text-[14px] opacity-80 sm:ml-2 sm:inline md:text-[15px]">{b.subtitle}</span>}
      </div>
      {b.code && (
        <button type="button" onClick={copy} className={`inline-flex items-center gap-2 rounded-full border border-dashed px-3.5 py-1 text-[12px] uppercase tracking-[0.14em] ${t.chip}`} aria-label={`Copy code ${b.code}`}>
          Code <b className="font-semibold tracking-[0.18em]">{b.code}</b>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5 opacity-60" />}
        </button>
      )}
      <span className="text-[12px] uppercase tracking-[0.14em] underline underline-offset-4">Shop now</span>
      <BowDoodle className="hidden h-7 w-7 shrink-0 opacity-70 md:block" />
    </div>
  );
  return (
    <div className={`relative border-b border-forest-900/10 ${t.bg} ${t.text}`}>
      {preview ? inner : <Link href={b.link || "/shop"} className="block">{inner}</Link>}
      {onClose && (
        <button onClick={onClose} aria-label="Hide banner" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 opacity-60 hover:opacity-100 md:right-4">
          <X className="h-4 w-4" strokeWidth={1.6} />
        </button>
      )}
    </div>
  );
}

/** Live sale banners under the header. Rotates if there are several; can be hidden for the visit. */
export default function SaleBanner({ banners }: { banners: BannerData[] }) {
  const path = usePathname();
  const [i, setI] = useState(0);
  const [hidden, setHidden] = useState(true);
  const [fromIg, setFromIg] = useState(false);
  useEffect(() => { setFromIg(cameFromInstagram()); }, []);
  // An Instagram offer shows only to people who came from Instagram (see audience.ts).
  const shown = forVisitor(banners, fromIg);
  const key = shown.map((b) => b.id).join(",");
  useEffect(() => { setHidden(sessionStorage.getItem("tb-banner-hidden") === key); }, [key]);
  useEffect(() => {
    if (shown.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % shown.length), 6000);
    return () => clearInterval(t);
  }, [shown.length]);
  // On the home page the sale is a billboard on the shop front instead (see ShopFront).
  // At checkout the banner stays out of the way of the order form.
  if (!shown.length || hidden || path === "/" || path?.startsWith("/checkout")) return null;
  const b = shown[i % shown.length];
  return (
    <div className="tb-banner" key={b.id}>
      <BannerCard b={b} onClose={() => { sessionStorage.setItem("tb-banner-hidden", key); setHidden(true); }} />
    </div>
  );
}
