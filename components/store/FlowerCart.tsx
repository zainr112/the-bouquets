"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SEASONS, type Season } from "@/lib/seasons";
import { Caveat, Gulzar, Mirza } from "next/font/google";
import { useCart } from "@/lib/cart";
import ProductImage from "./ProductImage";
import { sized } from "@/lib/format";
import type { CardProduct } from "./ProductCard";
import type { StallConfig } from "@/lib/stall";
import s from "./FlowerCart.module.css";

const urdu = Gulzar({ subsets: ["arabic"], weight: "400", variable: "--font-urdu", display: "swap", preload: false });
const paint = Mirza({ subsets: ["arabic", "latin"], weight: ["600", "700"], variable: "--font-paint", display: "swap", preload: false });
const hand = Caveat({ subsets: ["latin"], weight: ["700"], variable: "--font-hand", display: "swap", preload: false });

const num = (n: number) => n.toLocaleString("en-US");
/** Rounded so the server and the browser draw exactly the same numbers. */
const r2 = (n: number) => Math.round(n * 100) / 100;

/** A wooden cart wheel with an iron tyre and a brass hub. */
function Wheel() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      <circle cx="50" cy="50" r="46" fill="none" stroke="#2b2420" strokeWidth="6" />
      <circle cx="50" cy="50" r="40.5" fill="none" stroke="#8a5a34" strokeWidth="6" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="#a8743f" strokeWidth="1.2" opacity=".8" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6;
        return <line key={i} x1={r2(50 + Math.cos(a) * 9)} y1={r2(50 + Math.sin(a) * 9)} x2={r2(50 + Math.cos(a) * 38)} y2={r2(50 + Math.sin(a) * 38)} stroke="#7a4d2b" strokeWidth="3.4" strokeLinecap="round" />;
      })}
      <circle cx="50" cy="50" r="11" fill="#7a4d2b" />
      <circle cx="50" cy="50" r="7" fill="#d9a441" stroke="#8a6220" strokeWidth="1.5" />
      <circle cx="48" cy="48" r="2" fill="#fff3cf" opacity=".8" />
    </svg>
  );
}

/** A little hand-drawn sprig: a stem, leaves and three small flowers. */
function Sprig({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 60 70" aria-hidden style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M30 68 C30 50 26 36 18 22 M30 52 C34 40 40 32 46 24 M30 60 C30 48 32 30 31 14" stroke="#5f8a4a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M24 44 q-10 -2 -12 -10 q9 0 12 10z M36 46 q10 -4 11 -12 q-9 1 -11 12z M31 34 q-7 -5 -6 -12 q7 3 6 12z" fill="#6f9a55" />
      {([[18, 20, "#f29bb0"], [46, 22, "#f6c453"], [31, 12, "#fffaf0"]] as const).map(([x, y, c]) => (
        <g key={x}>
          {[0, 72, 144, 216, 288].map((d) => <ellipse key={d} cx={x} cy={y - 4.2} rx="3.2" ry="4.6" fill={c} stroke="rgba(90,40,20,.25)" strokeWidth=".6" transform={`rotate(${d} ${x} ${y})`} />)}
          <circle cx={x} cy={y} r="2.4" fill="#d98a2b" />
        </g>
      ))}
    </svg>
  );
}

/** A thin painted vine with small flowers, used as a divider. */
function Vine() {
  return (
    <svg className={s.vine} viewBox="0 0 160 18" aria-hidden>
      <path d="M4 10 C30 2 50 16 80 9 S130 2 156 10" stroke="#9cc47f" strokeWidth="1.6" fill="none" />
      {[24, 56, 80, 104, 136].map((x, i) => (
        <g key={x}>
          {[0, 72, 144, 216, 288].map((d) => <ellipse key={d} cx={x} cy={6.5} rx="2" ry="3" fill={i % 2 ? "#f6c453" : "#f29bb0"} transform={`rotate(${d} ${x} 9.5)`} />)}
          <circle cx={x} cy="9.5" r="1.6" fill="#fff3cf" />
        </g>
      ))}
    </svg>
  );
}

/** A string of marigolds (genda) hanging under the awning, with a few leaves. */
function Garland() {
  const beads: React.ReactNode[] = [];
  let k = 0;
  for (const [a, b] of [[0, 250], [250, 500], [500, 750], [750, 1000]]) {
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, big = i % 4 === 2;
      beads.push(<circle key={k++} cx={r2(a + (b - a) * t)} cy={r2(7 + 20 * Math.sin(Math.PI * t))} r={big ? 7.5 : 6} fill={["#f08a1c", "#f6b12a", "#e9761a"][i % 3]} stroke="#b9571a" strokeWidth=".8" />);
    }
    beads.push(<path key={k++} d={`M${a + 4} 6 q6 -7 12 -2 q-6 6 -12 2z`} fill="#5f8a4a" />);
    beads.push(<circle key={k++} cx={(a + b) / 2} cy="31" r="4" fill="#fff6e0" stroke="#d9c39a" strokeWidth=".8" />);
  }
  return <svg className={s.garland} viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden>{beads}</svg>;
}

/** A brass rehri ghanti, made with Web Audio (no sound file to download). */
function ring() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const now = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.value = 0.22;
    out.connect(ctx.destination);
    for (const [hit, at] of [[1, 0], [0.7, 0.16]] as const) {
      for (const [f, g, d] of [[1180, 1, 1.4], [2770, 0.45, 0.9], [4150, 0.2, 0.5], [590, 0.25, 1.1]] as const) {
        const o = ctx.createOscillator();
        const v = ctx.createGain();
        o.type = "sine";
        o.frequency.value = f;
        v.gain.setValueAtTime(0.0001, now + at);
        v.gain.exponentialRampToValueAtTime(g * hit, now + at + 0.008);
        v.gain.exponentialRampToValueAtTime(0.0001, now + at + d);
        o.connect(v).connect(out);
        o.start(now + at);
        o.stop(now + at + d + 0.05);
      }
    }
    setTimeout(() => ctx.close(), 2000);
  } catch {
    /* no sound available */
  }
}

/** The bell that hangs from the canopy. Tap it to ring. */
function Bell({ onRing, swinging }: { onRing: () => void; swinging: boolean }) {
  return (
    <button type="button" onClick={onRing} className={`${s.bell} ${swinging ? s.swing : ""}`} aria-label="Ring the rehri bell" title="Ring the bell!">
      <svg viewBox="0 0 40 60" aria-hidden>
        <path d="M20 0v12" stroke="#5a3a1a" strokeWidth="2" />
        <path d="M8 44c0-18 4-30 12-30s12 12 12 30z" fill="#e9b949" stroke="#9c6b12" strokeWidth="2" />
        <path d="M5 44h30v4H5z" fill="#c98d1d" stroke="#9c6b12" strokeWidth="1.5" />
        <path d="M14 22c2-4 4-5 6-5" stroke="#fff6cc" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".8" />
        <circle cx="20" cy="53" r="4.5" fill="#9c6b12" />
      </svg>
    </button>
  );
}

function CartItem({ p, label }: { p: CardProduct; label: string }) {
  const { add } = useCart();
  return (
    <div className={s.item}>
      <Link href={`/product/${p.slug}`} className={s.stand} aria-label={`${p.name}, Rs ${num(p.price)}`}>
        <span className={s.ph}>
          {p.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={sized(p.image, 400)} alt={p.name} loading="lazy" />
          ) : (
            <ProductImage image={null} type={p.type} name={p.name} />
          )}
        </span>
        <span className={s.basket} aria-hidden />
        <span className={`${s.tag} ${s.ur}`} aria-hidden><b>{num(p.price)}</b> روپے</span>
      </Link>
      {p.inStock ? (
        <button type="button" className={`${s.add} ${s.ur}`} aria-label={`Add ${p.name} to bag`}
          onClick={() => add({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, type: p.type })}>
          {label}
        </button>
      ) : (
        <span className={`${s.add} ${s.out} ${s.ur}`}>ختم ہو گئے</span>
      )}
    </div>
  );
}

export default function FlowerCart({ products, config: c, season = null }: { products: CardProduct[]; config: StallConfig; season?: Season | null }) {
  const [swinging, setSwinging] = useState(false);
  // The Urdu lettering's font is large (about 190 KB), so it is only asked for when the cart comes near the screen,
  // not while the first screen is still loading.
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onRing = () => {
    ring();
    setSwinging(false);
    requestAnimationFrame(() => setSwinging(true));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setSwinging(false), 1400);
  };
  const look = season ? SEASONS[season] : null;
  const shelf = products.slice(0, 4);
  const specials = c.specials.length ? c.specials : shelf.map((p) => ({ name: p.name, price: p.price }));
  const accent = "ریڑھی";

  return (
    <div ref={box} className={`${s.wrap} ${near ? urdu.variable : ""} ${paint.variable} ${hand.variable}`} data-season={season ?? undefined}>
      {c.title && (
        <h2 className={`${s.head} ${s.paint}`}>
          {c.title.split(accent).flatMap((part, i) => (i ? [<span key={i}>{accent}</span>, part] : [part]))}
        </h2>
      )}

      <div className={s.cart}>
        <div className={s.sign}>
          <Sprig className={`${s.star} ${s.l}`} />
          <Sprig className={`${s.star} ${s.r}`} flip />
          <div className={`${s.signText} ${s.paint}`}>{c.sign}</div>
          {c.tagline && <div className={s.signSub}>{c.tagline}</div>}
          {look && <div className={`${s.badge} ${s.paint}`}>{look.badge}</div>}
        </div>

        <div className={`${s.top} ${swinging ? s.sway : ""}`}>
          <div className={s.canopy} aria-hidden />
          <div className={s.jhalar} aria-hidden />
          <Garland />
          {look && (
            <div className={s.deco} aria-hidden>
              {[0, 1].map((side) => (
                <div key={side}>{look.deco.map((d, i) => <span key={i} style={{ animationDelay: `${(i + side * 3) * 0.35}s` }}>{d}</span>)}</div>
              ))}
            </div>
          )}
          <Bell onRing={onRing} swinging={swinging} />
        </div>

        <div className={s.shelf}>
          <span className={`${s.pole} ${s.l}`} aria-hidden />
          <span className={`${s.pole} ${s.r}`} aria-hidden />
          <div className={s.row}>
            {shelf.map((p) => <CartItem key={p.id} p={p} label={c.bellText} />)}
          </div>
          <div className={s.ledge} aria-hidden />
        </div>

        <div className={s.counter} aria-hidden />

        <div className={s.body}>
          <span className={s.handle} aria-hidden />
          <div className={s.chev} aria-hidden />
          <div className={s.panel}>
            <Sprig className={`${s.bunch} ${s.l}`} />
            <Sprig className={`${s.bunch} ${s.r}`} flip />
            <div className={s.inner}>
              <div className={s.words}>
                <Vine />
                {c.headline && <div className={`${s.tl} ${s.paint}`}>{c.headline}</div>}
                {c.headlineAccent && <div className={`${s.tl2} ${s.paint}`}>{c.headlineAccent}</div>}
              </div>
              {specials.length > 0 && (
                <div className={s.board}>
                  <h4 className={s.paint}>{c.specialsTitle}</h4>
                  <ul>
                    {specials.map((x) => (
                      <li key={x.name}><span dir="auto">{x.name}</span><span>{num(x.price)}</span></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
          <div className={s.ghungroo} aria-hidden />
        </div>

        <div className={s.wheels} aria-hidden><Wheel /><Wheel /></div>
        <div className={s.shadow} aria-hidden />
      </div>
    </div>
  );
}
