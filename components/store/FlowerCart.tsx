"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { SEASONS, type Season } from "@/lib/seasons";
import { Caveat, Gulzar, Mirza } from "next/font/google";
import { useCart } from "@/lib/cart";
import ProductImage from "./ProductImage";
import { sized } from "@/lib/format";
import type { CardProduct } from "./ProductCard";
import type { StallConfig } from "@/lib/stall";
import s from "./FlowerCart.module.css";

const urdu = Gulzar({ subsets: ["arabic"], weight: "400", variable: "--font-urdu", display: "swap" });
const paint = Mirza({ subsets: ["arabic", "latin"], weight: ["600", "700"], variable: "--font-paint", display: "swap" });
const hand = Caveat({ subsets: ["latin"], weight: ["700"], variable: "--font-hand", display: "swap" });

const num = (n: number) => n.toLocaleString("en-US");
/** Rounded so the server and the browser draw exactly the same numbers. */
const r2 = (n: number) => Math.round(n * 100) / 100;

/** A painted rehri wheel. */
function Wheel() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      <circle cx="50" cy="50" r="46" fill="none" stroke="#1b2a22" strokeWidth="6" />
      <circle cx="50" cy="50" r="42" fill="none" stroke="#d7102f" strokeWidth="3.5" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="#ffb000" strokeWidth="1.5" />
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i * Math.PI) / 12;
        return <line key={i} x1={r2(50 + Math.cos(a) * 7)} y1={r2(50 + Math.sin(a) * 7)} x2={r2(50 + Math.cos(a) * 37)} y2={r2(50 + Math.sin(a) * 37)} stroke={i % 2 ? "#ff3d8b" : "#555"} strokeWidth="1.1" />;
      })}
      <circle cx="50" cy="50" r="9" fill="#ffb000" stroke="#1b2a22" strokeWidth="2" />
      <circle cx="50" cy="50" r="3" fill="#d7102f" />
    </svg>
  );
}

/** A marigold garland hanging under the canopy. */
function Garland() {
  const beads: React.ReactNode[] = [];
  for (const [a, b] of [[0, 200], [200, 400], [400, 600], [600, 800], [800, 1000]]) {
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      beads.push(<ellipse key={`${a}-${i}`} cx={a + (b - a) * t} cy={r2(8 + 24 * Math.sin(Math.PI * t))} rx="9" ry="7" fill={["#ff7a00", "#ffb000", "#ff3d8b"][i % 3]} stroke="#b85d00" strokeWidth="1" />);
    }
    beads.push(<path key={`leaf-${a}`} d={`M${(a + b) / 2} 32 l0 7`} stroke="#0a8a4f" strokeWidth="3" />);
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
    <div className={`${s.wrap} ${urdu.variable} ${paint.variable} ${hand.variable}`} data-season={season ?? undefined}>
      {c.title && (
        <h2 className={`${s.head} ${s.paint}`}>
          {c.title.split(accent).flatMap((part, i) => (i ? [<span key={i}>{accent}</span>, part] : [part]))}
        </h2>
      )}

      <div className={s.cart}>
        <div className={s.sign}>
          <i className={`${s.star} ${s.l}`} aria-hidden>✿</i>
          <i className={`${s.star} ${s.r}`} aria-hidden>✿</i>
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
            <span className={`${s.bunch} ${s.l}`} aria-hidden>💐</span>
            <span className={`${s.bunch} ${s.r}`} aria-hidden>💐</span>
            <div className={s.inner}>
              <div className={s.words}>
                <div className={s.flw} aria-hidden><u>✿</u><b>❀</b><u>✿</u><b>❀</b><u>✿</u></div>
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
