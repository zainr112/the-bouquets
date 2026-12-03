"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { BellRing, Plus } from "lucide-react";
import { useCart } from "@/lib/cart";
import { rs, waLink } from "@/lib/format";
import ProductImage from "./ProductImage";
import type { CardProduct } from "./ProductCard";
import type { StallConfig } from "@/lib/stall";

const WOOD = "#A9784A";
const WOOD_DARK = "#7A522F";
const STRIPES = "linear-gradient(90deg, var(--color-forest-800) 50%, var(--color-cream-50) 50%)";
const ease = [0.22, 1, 0.36, 1] as const;

/** Small pot of tulips that sits on the counter. */
function Pot({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 80 100" className={`h-20 w-16 md:h-24 md:w-20 ${flip ? "-scale-x-100" : ""}`} aria-hidden>
      <g className="animate-sway">
        <path d="M40 70 V 28" stroke="#2E6148" strokeWidth="3" />
        <path d="M40 70 C 34 52 24 44 18 34" stroke="#2E6148" strokeWidth="3" fill="none" />
        <path d="M40 70 C 46 52 56 46 62 38" stroke="#2E6148" strokeWidth="3" fill="none" />
        <path d="M40 62 C 30 58 26 50 28 44 C 34 48 38 54 40 62 Z" fill="#477A5F" />
        {[[40, 26, "#E7A9A6"], [18, 32, "#F2C14E"], [62, 36, "#C98482"]].map(([x, y, c], i) => (
          <path key={i} transform={`translate(${x} ${y})`} d="M-8 -2 C -9 -14 -4 -17 0 -11 C 4 -17 9 -14 8 -2 C 6 6 -6 6 -8 -2 Z" fill={c as string} />
        ))}
      </g>
      <path d="M18 68 H62 L57 96 H23 Z" fill="#C98482" />
      <rect x="15" y="64" width="50" height="9" rx="3" fill="#B06D6C" />
    </svg>
  );
}

function Bunting({ count = 13 }: { count?: number }) {
  const colors = ["#E9C3C0", "#D3DFCF", "#C9A96E", "#F7F2E8", "#C98482"];
  return (
    <div className="pointer-events-none relative z-10 mx-4 -mt-1 h-14 md:mx-8">
      <svg className="absolute inset-x-0 top-0 h-6 w-full" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden>
        <path d="M0 1 Q 50 9 100 1" stroke={WOOD_DARK} strokeWidth="0.35" fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-x-0 top-0 flex justify-between px-[2%]">
        {Array.from({ length: count }).map((_, i) => {
          const sag = Math.sin((Math.PI * (i + 0.5)) / count) * 14;
          return (
            <motion.span
              key={i}
              className="block h-7 w-5 origin-top md:h-9 md:w-7"
              style={{ marginTop: 2 + sag, backgroundColor: colors[i % colors.length], clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              animate={{ rotate: [-6, 6, -6] }}
              transition={{
                scaleY: { duration: 0.5, delay: 0.6 + i * 0.04, ease },
                rotate: { duration: 3 + (i % 3) * 0.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.15 },
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

const CURTAIN =
  "linear-gradient(180deg, rgba(0,0,0,0) 70%, rgba(0,0,0,0.18)), repeating-linear-gradient(90deg, #b9636b 0 10px, #a4525a 10px 18px, #8f454d 18px 24px, #a4525a 24px 30px)";
const CONFETTI = ["#F2C14E", "#E9C3C0", "#D3DFCF", "#C98482", "#E2DBEE", "#FBE6A8"];

/** Velvet curtains that sweep open (with a little confetti pop) when the stall scrolls into view. */
function Curtains() {
  const spring = { type: "spring", stiffness: 60, damping: 12, delay: 0.45 } as const;
  return (
    <motion.div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" initial="closed" whileInView="open" viewport={{ once: true, amount: 0.3 }}>
      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          className={`absolute inset-y-0 w-1/2 shadow-[0_0_24px_rgba(0,0,0,0.25)] ${side === "left" ? "left-0 origin-left" : "right-0 origin-right"}`}
          style={{ background: CURTAIN }}
          variants={{ closed: { scaleX: 1 }, open: { scaleX: 0.055 } }}
          transition={spring}
        >
          {/* gold tie-back appears once gathered */}
          <motion.span
            className="absolute inset-x-0 top-[42%] h-3 rounded-full bg-gradient-to-b from-[#E4C987] to-[#B08D4F] md:h-4"
            variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }}
            transition={{ delay: 1.1, duration: 0.3 }}
          />
        </motion.div>
      ))}
      {Array.from({ length: 22 }).map((_, i) => {
        const a = (i / 22) * Math.PI * 2;
        const r = 120 + (i % 4) * 45;
        return (
          <motion.span
            key={i}
            className="absolute top-1/3 left-1/2 h-2.5 w-2.5 md:h-3 md:w-3"
            style={{ backgroundColor: CONFETTI[i % CONFETTI.length], borderRadius: i % 3 ? "2px" : "999px" }}
            variants={{
              closed: { opacity: 0, x: 0, y: 0, scale: 0, rotate: 0 },
              open: { opacity: [0, 1, 1, 0], x: Math.cos(a) * r, y: [0, Math.sin(a) * r * 0.7, Math.sin(a) * r * 0.7 + 90], scale: [0, 1.2, 1, 0.8], rotate: 220 + i * 25 },
            }}
            transition={{ duration: 1.5, delay: 0.75 + (i % 5) * 0.03, ease: "easeOut" }}
          />
        );
      })}
    </motion.div>
  );
}

function ShelfItem({ p, i }: { p: CardProduct; i: number }) {
  const { add } = useCart();
  return (
    <motion.div
      className="group relative flex flex-col items-center px-3 pt-10 md:px-5"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 140, damping: 16, delay: 0.85 + i * 0.12 }}
    >
      {/* hanging price tag */}
      <div className="absolute top-0 right-4 z-10 flex origin-top flex-col items-center md:right-6 group-hover:animate-[swing_1.2s_ease-in-out]">
        <span className="h-6 w-px bg-forest-900/40" />
        <span className="relative rounded-md bg-cream-50 px-2.5 pt-3 pb-1.5 text-[12px] font-semibold text-forest-900 shadow-md ring-1 ring-forest-900/10">
          <span className="absolute left-1/2 top-1 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-cream-200 ring-1 ring-forest-900/20" />
          {rs(p.price)}
        </span>
      </div>

      <Link href={`/product/${p.slug}`} className="relative block w-full transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2">
        <div className="aspect-[4/5] w-full overflow-hidden rounded-t-[999px] rounded-b-lg border-[5px] border-cream-50 shadow-[0_12px_24px_-12px_rgba(18,40,29,0.45)]">
          <ProductImage image={p.image} type={p.type} name={p.name} />
        </div>
      </Link>
      {/* shelf plank segment — segments join into one continuous shelf */}
      <div className="relative -mx-3 mt-0 h-3.5 w-[calc(100%+1.5rem)] md:-mx-5 md:w-[calc(100%+2.5rem)]" style={{ background: `linear-gradient(${WOOD}, ${WOOD_DARK})` }} />
      <div className="-mx-3 h-2 w-[calc(100%+1.5rem)] bg-forest-900/10 md:-mx-5 md:w-[calc(100%+2.5rem)]" />

      <div className="mt-3 flex w-full items-start justify-between gap-2">
        <Link href={`/product/${p.slug}`} className="font-display text-lg leading-tight md:text-xl">{p.name}</Link>
        {p.inStock && (
          <button
            onClick={() => add({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, type: p.type })}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest-800 text-cream-100 transition hover:scale-110 hover:bg-forest-700"
            aria-label={`Add ${p.name} to basket`}
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function Stall({ products, whatsapp, config: c }: { products: CardProduct[]; whatsapp: string; config: StallConfig }) {
  const specials = c.specials.length ? c.specials.map((x, i) => ({ id: String(i), name: x.name, price: x.price })) : products.slice(0, 3);
  const lights = Array.from({ length: 18 });
  return (
    <div className="relative mx-auto max-w-6xl">
      {/* hanging sign */}
      <motion.div
        className="relative z-30 mx-auto flex w-fit flex-col items-center"
        initial={{ y: -40, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 120, damping: 12 }}
      >
        <div className="flex w-full justify-between px-8"><span className="h-5 w-0.5 bg-forest-900/40" /><span className="h-5 w-0.5 bg-forest-900/40" /></div>
        <motion.div
          className="origin-top rounded-xl px-7 py-2.5 text-center shadow-lg md:px-10"
          style={{ background: `linear-gradient(${WOOD}, ${WOOD_DARK})`, border: `3px solid ${WOOD_DARK}` }}
          animate={{ rotate: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="font-display text-2xl leading-none text-cream-50 md:text-3xl">{c.sign}</div>
        </motion.div>
      </motion.div>

      {/* awning */}
      <div className="relative z-20 -mt-2 overflow-hidden rounded-t-2xl">
        <div className="h-4 bg-forest-900 md:h-5" />
        <div className="relative h-16 md:h-24" style={{ background: STRIPES, backgroundSize: "120px 100%", backgroundPosition: "center" }}>
          <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-black/15" />
        </div>
        <motion.div
          className="relative h-7 origin-top md:h-10"
          style={{
            background: STRIPES, backgroundSize: "120px 100%", backgroundPosition: "center",
            WebkitMaskImage: "radial-gradient(ellipse 50% 100% at 50% 0, #000 97%, transparent 100%)",
            maskImage: "radial-gradient(ellipse 50% 100% at 50% 0, #000 97%, transparent 100%)",
            WebkitMaskSize: "60px 100%", maskSize: "60px 100%", WebkitMaskPosition: "center", maskPosition: "center",
          }}
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2, ease }}
        >
          <div className="absolute inset-0 bg-black/15" />
        </motion.div>
        {/* fairy lights */}
        <div className="absolute inset-x-6 bottom-1 flex justify-between md:inset-x-10">
          {lights.map((_, i) => (
            <motion.span
              key={i}
              className="h-2 w-2 rounded-full bg-[#FBE6A8] shadow-[0_0_10px_3px_rgba(251,230,168,0.75)]"
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 2.2, repeat: Infinity, delay: (i % 6) * 0.35 }}
            />
          ))}
        </div>
      </div>

      {/* stall body */}
      <div className="relative mx-3 md:mx-6">
        {/* posts */}
        <div className="absolute -top-3 bottom-0 left-0 z-10 w-3 rounded-b md:w-4" style={{ background: `linear-gradient(90deg, ${WOOD_DARK}, ${WOOD})` }} />
        <div className="absolute -top-3 bottom-0 right-0 z-10 w-3 rounded-b md:w-4" style={{ background: `linear-gradient(90deg, ${WOOD}, ${WOOD_DARK})` }} />

        <div className="relative bg-blush-200/70 px-3 pb-24 md:px-4 md:pb-28">
          {/* back wall: soft wallpaper dots */}
          <div className="absolute inset-0 opacity-40" style={{ backgroundImage: "radial-gradient(var(--color-blush-300) 1.5px, transparent 1.5px)", backgroundSize: "22px 22px" }} />
          <Curtains />
          <Bunting />
          <div className="relative flex flex-wrap justify-center gap-y-10 px-2 md:px-4">
            {products.slice(0, 4).map((p, i) => <div key={p.id} className="w-1/2 lg:w-1/4"><ShelfItem p={p} i={i} /></div>)}
          </div>
        </div>

        {/* counter */}
        <div className="relative z-20 -mx-3 md:-mx-6">
          <div className="pointer-events-none absolute -top-[4.6rem] left-6 md:-top-[5.6rem] md:left-12"><Pot /></div>
          <div className="pointer-events-none absolute -top-[4.6rem] right-6 md:-top-[5.6rem] md:right-12"><Pot flip /></div>
          <div className="h-4 rounded-md shadow-md md:h-5" style={{ background: `linear-gradient(${WOOD}, ${WOOD_DARK})` }} />
          <div
            className="mx-2 grid items-center gap-6 rounded-b-2xl px-6 py-8 text-cream-100 md:mx-4 md:grid-cols-[1fr_auto_1fr] md:px-10"
            style={{ backgroundColor: "var(--color-forest-800)", backgroundImage: "repeating-linear-gradient(90deg, transparent 0 46px, rgba(0,0,0,0.12) 46px 48px)" }}
          >
            {/* chalkboard */}
            <motion.div
              className="mx-auto w-full max-w-xs -rotate-2 rounded-lg border-[6px] p-4 shadow-xl md:mx-0"
              style={{ borderColor: WOOD, backgroundColor: "#22302A" }}
              whileHover={{ rotate: 0, scale: 1.03 }}
            >
              <div className="font-display text-xl italic text-cream-50">{c.specialsTitle}</div>
              <ul className="mt-2 space-y-1 text-[13px] text-cream-100/80">
                {specials.map((p) => (
                  <li key={p.id} className="flex justify-between gap-3 border-b border-dashed border-cream-100/15 pb-1">
                    <span className="truncate">{p.name}</span><span>{rs(p.price)}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <div className="text-center">
              {c.tagline && <div className="eyebrow text-blush-300">{c.tagline}</div>}
              <div className="mt-2 font-display text-3xl leading-tight md:text-4xl">{c.headline}{c.headline && c.headlineAccent && <br />}<span className="italic text-blush-300">{c.headlineAccent}</span></div>
            </div>

            <div className="flex flex-col items-center gap-3 md:items-end">
              <a href={waLink(whatsapp, c.bellMessage || "Hi! ")} target="_blank" rel="noreferrer"
                className="group flex items-center gap-3 rounded-full bg-cream-50 py-2 pr-5 pl-2 text-forest-900 transition hover:bg-white">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-400 text-forest-900">
                  <BellRing className="h-5 w-5 group-hover:animate-[ring_0.6s_ease-in-out_2]" />
                </span>
                <span className="text-sm font-medium">{c.bellText}</span>
              </a>
              {c.linkText && <Link href="/trending" className="text-sm text-cream-100/70 underline-offset-4 hover:text-cream-100 hover:underline">{c.linkText}</Link>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
