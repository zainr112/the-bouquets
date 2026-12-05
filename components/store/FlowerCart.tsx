"use client";
import Link from "next/link";
import { Caveat, Gulzar, Mirza } from "next/font/google";
import { useCart } from "@/lib/cart";
import ProductImage from "./ProductImage";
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

function CartItem({ p, label }: { p: CardProduct; label: string }) {
  const { add } = useCart();
  return (
    <div className={s.item}>
      <Link href={`/product/${p.slug}`} className={s.stand} aria-label={`${p.name}, Rs ${num(p.price)}`}>
        <span className={s.ph}>
          {p.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.image} alt={p.name} loading="lazy" />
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

export default function FlowerCart({ products, config: c }: { products: CardProduct[]; config: StallConfig }) {
  const shelf = products.slice(0, 4);
  const specials = c.specials.length ? c.specials : shelf.map((p) => ({ name: p.name, price: p.price }));
  const accent = "ریڑھی";

  return (
    <div className={`${s.wrap} ${urdu.variable} ${paint.variable} ${hand.variable}`}>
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
        </div>

        <div className={s.top} aria-hidden>
          <div className={s.canopy} />
          <div className={s.jhalar} />
          <Garland />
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
