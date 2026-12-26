"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { BannerData } from "./SaleBanner";
import { cameFromInstagram, forVisitor } from "./audience";
import { waLink } from "@/lib/format";
import { Anton, Caveat, Mirza } from "next/font/google";
import { shopArt, type Pic } from "./shopfront-art";
import { newYearArt, FIREWORKS } from "./newyear-art";
import s from "./ShopFront.module.css";

const paint = Mirza({ subsets: ["arabic", "latin"], weight: ["600", "700"], variable: "--font-paint", display: "swap" });
const flexFont = Anton({ subsets: ["latin"], weight: "400", variable: "--font-flex", display: "swap" });
const hand = Caveat({ subsets: ["latin"], weight: ["700"], variable: "--font-hand", display: "swap" });

type Time = "morning" | "evening" | "night";
const PETALS = [[52, 15, 3, 0.9], [71, 19, 11, 0.7], [44, 14, 6, 1.1], [86, 21, 15, 0.8], [63, 17, 9, 1.2], [93, 13, 1, 0.75], [57, 22, 18, 1]];
const CLOUDS = [[4, 140, 30, 1], [13, 190, 120, 0.7], [1, 160, 80, 0.85]];

/** The shop's look follows the Lahore clock: morning sun, golden evening, lamps at night. */
function lahoreTime(): Time {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Karachi" }).format(new Date()));
  return h >= 6 && h < 16 ? "morning" : h >= 16 && h < 19 ? "evening" : "night";
}


/** Door chime from Web Audio, no file. Browsers only allow sound after the first tap or key press. */
let audio: AudioContext | null = null;
function unlockAudio() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audio = audio || new Ctx();
    if (audio.state === "suspended") void audio.resume();
  } catch {}
}
function chime(soft = false) {
  if (!audio || audio.state !== "running") return;
  const notes = soft ? [1318, 1568, 1976, 2637] : [1568, 1760, 2093, 2349, 2637, 3136];
  const now = audio.currentTime;
  for (let i = 0; i < (soft ? 5 : 8); i++) {
    const o = audio.createOscillator(), g = audio.createGain(), t = now + i * (soft ? 0.16 : 0.1) + Math.random() * 0.04;
    o.frequency.value = notes[(Math.random() * notes.length) | 0];
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(soft ? 0.04 : 0.07, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 2.1);
  }
}

function paintGrain(c: HTMLCanvasElement) {
  const w = c.clientWidth, h = c.clientHeight;
  if (!w || !h) return;
  c.width = w; c.height = h;
  const tile = document.createElement("canvas");
  tile.width = tile.height = 160;
  const tx = tile.getContext("2d"), cx = c.getContext("2d");
  if (!tx || !cx) return;
  const d = tx.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random() < 0.5 ? 0 : 255;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = Math.random() * 16;
  }
  tx.putImageData(d, 0, 0);
  const pat = cx.createPattern(tile, "repeat");
  if (pat) { cx.fillStyle = pat; cx.fillRect(0, 0, w, h); }
}

/** The home page opens on a vintage flower shop on a Lahore lane. One tap on the door, or the first scroll down, plays the
 *  whole entry as a fixed-length animation (the door opens, you glide in, "come in"), then the page lands on the products. */
/** Marquee bulbs around the sale banner's frame, as share-of-side positions: 16 along the top and bottom, 3 down each side. */
const BULBS: { l: string; t: string }[] = (() => {
  const out: { l: string; t: string }[] = [];
  const at = (x: number, y: number) => out.push({ l: `${x}%`, t: `${y}%` });
  for (let i = 0; i < 16; i++) at(3 + (94 * i) / 15, 0);
  for (let i = 1; i <= 3; i++) at(100, (100 * i) / 4);
  for (let i = 15; i >= 0; i--) at(3 + (94 * i) / 15, 100);
  for (let i = 3; i >= 1; i--) at(0, (100 * i) / 4);
  return out;
})();

/** One firework burst drawn once as a picture (18 sparks and a soft flash), so it moves as a single layer. */
const RING = (c: string) => {
  let out = ``;
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2, x1 = Math.cos(a) * 16, y1 = Math.sin(a) * 16, x2 = Math.cos(a) * 42, y2 = Math.sin(a) * 42;
    out += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/><circle cx="${(x2 * 1.08).toFixed(1)}" cy="${(y2 * 1.08).toFixed(1)}" r="1.5" fill="#fff"/>`;
  }
  return out;
};

/** Print colours for each banner theme, on the flex banner over the shop sign. */
const POSTER: Record<string, { paper: string; ink: string; accent: string }> = {
  blush: { paper: "#f6dcd8", ink: "#3a1d24", accent: "#8a2a3b" },
  butter: { paper: "#f8e9b8", ink: "#3a2c12", accent: "#8a5a12" },
  lilac: { paper: "#e7def3", ink: "#2c2140", accent: "#5e3f8f" },
  sage: { paper: "#dbe6d6", ink: "#1f3326", accent: "#2f5a3e" },
  peach: { paper: "#f9dccb", ink: "#3d2216", accent: "#a14a26" },
  forest: { paper: "#24392d", ink: "#f6efe0", accent: "#e8c983" },
  flex: { paper: "#e6007e", ink: "#ffffff", accent: "#ffe600" },
};

export default function ShopFront({ pics, banners: all = [], notice = "", whatsapp = "", festive = false, year = 2027 }: {
  pics: Pic[]; banners?: BannerData[]; notice?: string; whatsapp?: string;
  /** New Year: fairy lights, bunting and fireworks, with the street lit up at night. */
  festive?: boolean; year?: number;
}) {
  const art = useMemo(() => shopArt(pics), [pics]);
  const ny = useMemo(() => (festive ? newYearArt(year) : null), [festive, year]);
  const deco = useRef<SVGSVGElement[]>([]);
  const [time, setTime] = useState<Time>("morning");
  const walk = useRef<HTMLElement>(null), cam = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null);
  const doorWrap = useRef<HTMLDivElement>(null), door = useRef<SVGSVGElement>(null), bladeWrap = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null), words = useRef<HTMLDivElement>(null), hint = useRef<HTMLDivElement>(null), grain = useRef<HTMLCanvasElement>(null);
  const enterRef = useRef<() => void>(() => {});
  const board = useRef<HTMLDivElement>(null);
  const flex = useRef<HTMLDivElement>(null);
  const [bi, setBi] = useState(0);
  // An Instagram offer goes on the billboard only for people who came from Instagram (see audience.ts).
  const [fromIg, setFromIg] = useState(false);
  useEffect(() => { setFromIg(cameFromInstagram()); }, []);
  const banners = forVisitor(all, fromIg);
  const hasBoard = banners.length > 0;
  const layoutRef = useRef<() => void>(() => {});
  // The billboard can appear after the first layout (an Instagram visitor), so place it again when it does.
  useEffect(() => { layoutRef.current(); }, [hasBoard]);
  useEffect(() => {
    if (banners.length < 2) return;
    const t = setInterval(() => setBi((n) => (n + 1) % banners.length), 6000);
    return () => clearInterval(t);
  }, [banners.length]);
  const timeRef = useRef<Time>("morning");
  const toneRef = useRef<() => void>(() => {});

  useEffect(() => {
    const update = () => { const t = festive ? "night" : lahoreTime(); timeRef.current = t; setTime(t); toneRef.current(); };
    update();
    const id = setInterval(update, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const W = walk.current, C = cam.current, Sv = svg.current, DW = doorWrap.current, D = door.current, BW = bladeWrap.current;
    const V = veil.current, Wd = words.current, Hn = hint.current, G = grain.current;
    if (!W || !C || !Sv || !DW || !D || !BW || !V || !Wd || !Hn || !G) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let K = 1, vb = { x: 0, y: 0, w: 1600, h: 900 }, maxZoom = 5, hdr = 0;
    const place = (el: HTMLElement, x: number, y: number, w: number, h: number) =>
      Object.assign(el.style, { left: `${(x - vb.x) * K}px`, top: `${(y - vb.y) * K}px`, width: `${w * K}px`, height: `${h * K}px` });

    // Fit the street to the screen: phones see the whole house, wide screens see the neighbours too.
    const layout = () => {
      hdr = (document.querySelector("header") as HTMLElement | null)?.offsetHeight ?? 0;
      W.style.setProperty("--hdr", `${hdr}px`);
      const w0 = C.clientWidth, h0 = C.clientHeight, a = w0 / h0;
      const w = Math.min(1800, Math.max(840, 900 * a));
      const B = board.current;
      const h = w / a;
      vb = { x: 800 - w / 2, y: 872 - h, w, h };
      K = w0 / w;
      Sv.setAttribute("viewBox", `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
      for (const d of deco.current) d?.setAttribute("viewBox", Sv.getAttribute("viewBox")!);
      place(DW, 748, 522, 104, 268);
      place(BW, 1136, 454, 48, 62);
      // The announcement is on a flex tied to the brick wall next door, its arrow pointing to the shop.
      // Phones see only a sliver of that wall, so there the flex hangs at the left edge of the view, beside the shop window.
      const F = flex.current;
      if (F) {
        const phone = K < 0.7, fw = phone ? 350 : 300, fh = phone ? 112 : 100;
        const fx = phone ? vb.x + 22 : 445 - fw, fy = phone ? 566 : 400;
        place(F, fx, fy, fw, fh);
        F.style.fontSize = `${Math.min((fw * K) / 20, (fh * K) / 6.4)}px`;
      }
      if (B) {
        // A flex banner tied across the upper floor, just above the gilded name sign and its lamps.
        const bw = 600, bh = 136;
        place(B, 800 - bw / 2, 146, bw, bh);
        B.style.fontSize = `${Math.min((bw * K) / 26, (bh * K) / 7)}px`;
      }
      C.style.transformOrigin = `${(800 - vb.x) * K}px ${(656 - vb.y) * K}px`;
      maxZoom = Math.max(3, (1.4 * h0) / (268 * K));
      paintGrain(G);
    };

    // While the street is on screen the site header takes on its time of day; elsewhere it stays cream.
    let visible = true, entering = false;
    const tone = () => {
      if (visible) document.documentElement.dataset.shopTone = timeRef.current;
      else delete document.documentElement.dataset.shopTone;
    };
    toneRef.current = tone;
    // Once the street is scrolled out of sight its animations pause, so scrolling the products stays smooth.
    const io = new IntersectionObserver(([e]) => {
      visible = e.intersectionRatio > 0.3; tone();
      if (e.isIntersecting) delete W.dataset.idle; else W.dataset.idle = "";
    }, { threshold: [0, 0.3, 0.6], rootMargin: "-120px 0px 0px 0px" }); // the sticky header covers the top of the screen
    io.observe(W);

    const productsTop = () => {
      const next = W.nextElementSibling as HTMLElement | null;
      return next ? window.scrollY + next.getBoundingClientRect().top - hdr : window.scrollY + W.getBoundingClientRect().bottom - hdr;
    };
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    let armed = true;

    // The entry runs on the graphics chip (Web Animations on transform and opacity), so it stays smooth whatever the page is doing.
    const enter = async () => {
      if (entering) return;
      entering = true; armed = false;
      unlockAudio();
      if (reduce) { window.scrollTo({ top: productsTop(), behavior: "smooth" }); entering = false; return; }
      chime();
      Hn.style.opacity = "0";
      const zoomFrames = Array.from({ length: 11 }, (_, i) => ({ transform: `scale(${Math.pow(maxZoom, i / 10).toFixed(4)})` }));
      const doorAnim = D.animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(-98deg)" }], { duration: 420, easing: "cubic-bezier(.45,0,.2,1)", fill: "forwards" });
      const camAnim = C.animate(zoomFrames, { duration: 650, delay: 60, easing: "cubic-bezier(.55,0,.3,1)", fill: "forwards" });
      V.style.visibility = "visible";
      const veilIn = V.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 470, easing: "ease-in", fill: "forwards" });
      const wordsIn = Wd.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 220, delay: 520, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" });
      setTimeout(() => chime(true), 560);
      await Promise.all([veilIn.finished, wordsIn.finished, camAnim.finished]).catch(() => {});
      await wait(200);
      // Behind the cream veil: jump to the products and put the shop back as it was for anyone scrolling up later.
      window.scrollTo({ top: productsTop(), behavior: "instant" as ScrollBehavior });
      doorAnim.cancel(); camAnim.cancel();
      Hn.style.opacity = "";
      const out = V.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: "ease-out", fill: "forwards" });
      await out.finished.catch(() => {});
      veilIn.cancel(); wordsIn.cancel(); out.cancel();
      V.style.visibility = "hidden";
      entering = false; tone();
    };
    enterRef.current = () => void enter();

    // The first scroll down while the shop fills the screen plays the entry instead of a plain scroll.
    const shopInView = () => { const r = W.getBoundingClientRect(); return r.top > -40 && r.top < window.innerHeight * 0.5; };
    const takeOver = (e: Event) => {
      if (entering) { if (e.cancelable) e.preventDefault(); return true; }
      if (!armed || !shopInView()) return false;
      if (e.cancelable) e.preventDefault();
      void enter();
      return true;
    };
    const onWheel = (e: WheelEvent) => { if (e.deltaY > 0 || entering) takeOver(e); };
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0]?.clientY ?? 0; };
    const onTouchMove = (e: TouchEvent) => { const dy = touchY - (e.touches[0]?.clientY ?? touchY); if (dy > 6 || entering) takeOver(e); };
    const onKey = (e: KeyboardEvent) => { if (["ArrowDown", "PageDown", " ", "Spacebar"].includes(e.key) && !(e.target as HTMLElement)?.closest?.("input,textarea,select,button,[role=button]")) takeOver(e); };
    const onScroll = () => { if (window.scrollY < 4) armed = true; };

    layoutRef.current = layout;
    layout();
    armed = shopInView();
    tone();
    const onResize = () => layout();
    window.addEventListener("resize", onResize);
    // Only the street listens for the first swipe: a blocking touch listener on the whole window made every scroll
    // further down the page wait for this script, which is what felt laggy on phones.
    W.addEventListener("wheel", onWheel, { passive: false });
    W.addEventListener("touchstart", onTouchStart, { passive: true });
    W.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    const unlock = ["pointerdown", "keydown", "touchend"] as const;
    unlock.forEach((e) => window.addEventListener(e, unlockAudio, { passive: true }));
    return () => {
      io.disconnect();
      window.removeEventListener("resize", onResize);
      W.removeEventListener("wheel", onWheel);
      W.removeEventListener("touchstart", onTouchStart);
      W.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      unlock.forEach((e) => window.removeEventListener(e, unlockAudio));
      delete document.documentElement.dataset.shopTone;
    };
  }, []);

  return (
    <section ref={walk} className={`${s.walk} ${paint.variable} ${hand.variable} ${flexFont.variable}`} data-time={time} data-festive={festive ? "" : undefined} aria-label="The Bouquets shop front">
      <h1 className="sr-only">The Bouquets: flowers, cakes and gifts, made by hand in Lahore</h1>
      <div className={s.pin}>
        <div className={s.intro}>
          <div ref={cam} className={s.cam}>
            <div className={`${s.sky} ${s.skyM}`} /><div className={`${s.sky} ${s.skyE}`} /><div className={`${s.sky} ${s.skyN}`} />
            <div className={s.sun} /><div className={s.stars} /><div className={s.moon} />
            {CLOUDS.map(([top, dur, delay, sc], i) => (
              <div key={i} className={s.cloud} style={{ top: `${top}%`, animationDuration: `${dur}s`, animationDelay: `-${delay}s`, scale: String(sc) }} />
            ))}
            <svg ref={svg} className={s.scene} viewBox="410 -428 780 1300" aria-hidden dangerouslySetInnerHTML={{ __html: art.scene }} />
            {ny && [ny.base, ...ny.bulbs].map((html, i) => (
              <svg key={i} ref={(el) => { if (el) deco.current[i] = el; }} className={`${s.scene} ${i ? `${s.twinkle} ${s[`tw${i}`]}` : ""}`}
                viewBox="410 -428 780 1300" aria-hidden dangerouslySetInnerHTML={{ __html: html }} />
            ))}
            <div ref={doorWrap} className={`${s.ovl} ${s.doorWrap}`} role="button" tabIndex={0} aria-label="Open the door and step inside"
              onClick={() => enterRef.current()} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enterRef.current(); } }}>
              <svg ref={door} className={s.door} viewBox="0 0 104 268" aria-hidden dangerouslySetInnerHTML={{ __html: art.door }} />
            </div>
            <div ref={bladeWrap} className={s.ovl} aria-hidden><svg className={s.blade} viewBox="0 0 48 62" dangerouslySetInnerHTML={{ __html: art.blade }} /></div>
            {notice && (
              <div ref={flex} className={s.board} style={{ "--paper": "#24392d", "--ink": "#f6efdf", "--accent": "#e2c27f" } as React.CSSProperties}>
                <span className={s.ropes} aria-hidden><i /><i /><i /><i /></span>
                <span className={s.poster} role="note">
                  <span className={s.folds} aria-hidden />
                  <span className={s.nTitle}>The Bouquets <span className={s.nArrow} aria-hidden>➜</span></span>
                  <span className={s.nText}>{notice}</span>
                  <span className={s.eyelets} aria-hidden><i /><i /><i /><i /></span>
                  <span className={s.lit} aria-hidden />
                </span>
              </div>
            )}
            {hasBoard && (() => {
              const b = banners[bi % banners.length], c = POSTER[b.theme] ?? POSTER.blush;
              const flex = b.theme === "flex", pct = flex ? /(\d{1,2})\s*%/.exec(`${b.title} ${b.subtitle}`)?.[1] : undefined;
              return (
                <div ref={board} className={s.board} data-flex={flex ? "" : undefined} style={{ "--paper": c.paper, "--ink": c.ink, "--accent": c.accent } as React.CSSProperties}>
                  <span className={s.ropes} aria-hidden><i /><i /><i /><i /></span>
                  <Link href={b.link || "/shop"} prefetch className={s.poster} key={b.id}>
                    <span className={s.folds} aria-hidden />
                    <span className={s.bTitle}><i className={s.spark} aria-hidden>✦</i>{b.title}<i className={`${s.spark} ${s.spark2}`} aria-hidden>✦</i></span>
                    {b.subtitle && <span className={s.bSub}>{b.subtitle}</span>}
                    <span className={s.bRow}>
                      {b.code && <span className={s.bCode}>Code <b>{b.code}</b></span>}
                      <span className={s.bShop}>Shop now →</span>
                    </span>
                    <span className={s.eyelets} aria-hidden><i /><i /><i /><i /></span>
                    <span className={s.lit} aria-hidden />
                    <span className={s.sheen} aria-hidden />
                    <span className={s.marquee} aria-hidden>
                      {BULBS.map((p, i) => <i key={i} className={i % 2 ? s.odd : undefined} style={{ left: p.l, top: p.t }} />)}
                    </span>
                  </Link>
                  {pct && <span className={s.burst} aria-hidden><span className={s.burstIn}><b>{pct}%</b><i>OFF</i></span></span>}
                </div>
              );
            })()}
            <svg className={s.bougain} viewBox="0 0 500 420" aria-hidden dangerouslySetInnerHTML={{ __html: art.bougain }} />
          </div>
        </div>
        <canvas ref={grain} className={s.grain} aria-hidden />
        <div className={s.vig} aria-hidden />
        <div className={s.petals} aria-hidden>
          {PETALS.map(([left, dur, delay, sc], i) => (
            <i key={i} className={s.petal} style={{ left: `${left}%`, animationDuration: `${dur}s`, animationDelay: `-${delay}s`, scale: String(sc) }} />
          ))}
        </div>
        {festive && (
          <div className={s.fireworks} aria-hidden>
            {FIREWORKS.map((f, i) => (
              <span key={i} className={s.fw} style={{ left: `${f.x}%`, top: `${f.y}%`, "--c": f.c, "--d": `${f.d}s`, "--r": `${f.r}vmin` } as React.CSSProperties}>
                <b />
                <svg className={s.ring} viewBox="-50 -50 100 100" dangerouslySetInnerHTML={{ __html: RING(f.c) }} />
              </span>
            ))}
          </div>
        )}
        <div ref={hint} className={s.hint}>
          <span className={s.hintRow}>
            <span className={s.pill} aria-hidden>Scroll or tap the door to <b>step inside</b></span>
            <Link href="/shop" prefetch className={s.deskShop}>Shop now →</Link>
          </span>
          <span className={s.chev} aria-hidden />
        </div>
      </div>
      {/* Phones: say what the shop is and give the two ways to order on the first screen, under a shorter street scene. */}
      <div className={s.phoneBar}>
        <p className={s.barTitle}>Fresh flowers and cakes, <em>delivered</em> across Lahore</p>
        <div className={s.barBtns}>
          <Link href="/shop" prefetch className={`${s.barBtn} ${s.gold}`}>Shop now</Link>
          {whatsapp
            ? <a href={waLink(whatsapp, "Hi The Bouquets! I'd like to place an order.")} target="_blank" rel="noreferrer" className={`${s.barBtn} ${s.line}`}>Order on WhatsApp</a>
            : <Link href="/make-your-own" className={`${s.barBtn} ${s.line}`}>Make your own</Link>}
        </div>
      </div>
      <div ref={veil} className={s.veil} aria-hidden>
        <div ref={words} className={s.welcome}>
          <p className={s.come}>come in</p>
          <span className={s.urdu} lang="ur" dir="rtl">خوش آمدید</span>
        </div>
      </div>
    </section>
  );
}
