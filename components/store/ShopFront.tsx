"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BannerData } from "./SaleBanner";
import { cameFromInstagram, forVisitor } from "./audience";
import { waLink } from "@/lib/format";
import { Anton, Caveat, Mirza } from "next/font/google";
import { GULBERG } from "./gulberg-geo";
import type { StreetArt } from "./street-art";
import dynamic from "next/dynamic";
// the people, traffic and birds come as their own download once the page has settled, so they never hold up the first screen
const GulbergLife = dynamic(() => import("./GulbergLife"), { ssr: false });
import s from "./ShopFront.module.css";

const paint = Mirza({ subsets: ["arabic", "latin"], weight: ["600", "700"], variable: "--font-paint", display: "swap", preload: false });
const flexFont = Anton({ subsets: ["latin"], weight: "400", variable: "--font-flex", display: "swap", preload: false });
const hand = Caveat({ subsets: ["latin"], weight: ["700"], variable: "--font-hand", display: "swap", preload: false });

type Time = "morning" | "evening" | "night";
export type Look = "classic" | "gulberg";
export type Weather = "clear" | "cloudy" | "rain" | "fog";

/** Where each street's door, hanging sign and camera sit, in scene units. */
const GEO = {
  classic: { h: 900, bottom: 872, door: { x: 748, y: 522, w: 104, h: 268 }, blade: { x: 1136, y: 454, w: 48, h: 62 }, origin: { x: 800, y: 656 } },
  gulberg: { h: GULBERG.height, bottom: GULBERG.bottom, door: GULBERG.door, blade: GULBERG.blade, origin: GULBERG.origin },
};

type Geo = (typeof GEO)["classic"];
type Fit = { K: number; vb: { x: number; y: number; w: number; h: number }; maxZoom: number; hdr: number };

/** Fits the street to the screen: phones see the whole house, wide screens see the neighbours too.
 *  It uses no outside names, because the page also runs its source as an inline script while the HTML is still
 *  arriving: the street is framed right in its first frame instead of jumping once the page's code has loaded.
 *  It only writes what has changed, so the second run (after hydration) costs nothing. */
function fitStreet(W: HTMLElement, g: Geo, look: string, box: { x: number; y: number; w: number; h: number }): Fit | null {
  const q = (n: string) => W.querySelector<HTMLElement>(`[data-p="${n}"]`);
  const set = (el: HTMLElement, k: string, v: string) => { if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v); };
  const hd = document.querySelector("header");
  const hdr = hd ? hd.offsetHeight : 0;
  set(W, "--hdr", `${hdr}px`);
  const C = q("cam"), Sv = q("scene");
  if (!C || !Sv) return null;
  const w0 = C.clientWidth, h0 = C.clientHeight;
  if (!w0 || !h0) return null;
  const a = w0 / h0, w = Math.min(1800, Math.max(840, g.h * a)), h = w / a;
  const vb = { x: 800 - w / 2, y: g.bottom - h, w, h }, K = w0 / w;
  const v = `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  if (Sv.getAttribute("viewBox") !== v) Sv.setAttribute("viewBox", v);
  const px = (n: number) => `${Math.round(n * 100) / 100}px`;
  const place = (el: HTMLElement | null, x: number, y: number, bw: number, bh: number) => {
    if (!el) return;
    set(el, "left", px((x - vb.x) * K)); set(el, "top", px((y - vb.y) * K)); set(el, "width", px(bw * K)); set(el, "height", px(bh * K));
  };
  place(q("door"), g.door.x, g.door.y, g.door.w, g.door.h);
  place(q("blade"), g.blade.x, g.blade.y, g.blade.w, g.blade.h);
  place(q("life"), box.x, box.y, box.w, box.h);
  // The announcement is on a flex tied to the brick wall next door, its arrow pointing to the shop.
  // Phones see only a sliver of that wall, so there the flex hangs at the left edge of the view, beside the shop window.
  // (on the Gulberg street it hangs across the flats above the chai khana, clear of the road sign)
  const F = q("flex");
  if (F) {
    const phone = K < 0.7, fw = phone ? 350 : 300, fh = phone ? 112 : 100, gul = look === "gulberg";
    place(F, phone ? vb.x + 22 : (gul ? 432 : 445) - fw, phone ? (gul ? 640 : 566) : gul ? 236 : 400, fw, fh);
    set(F, "font-size", px(Math.min((fw * K) / 20, (fh * K) / 6.4)));
  }
  // A flex banner tied across the upper floor, just above the gilded name sign and its lamps.
  const B = q("board");
  if (B) { place(B, 500, 146, 600, 136); set(B, "font-size", px(Math.min((600 * K) / 26, (136 * K) / 7))); }
  set(C, "transform-origin", `${px((g.origin.x - vb.x) * K)} ${px((g.origin.y - vb.y) * K)}`);
  return { K, vb, hdr, maxZoom: Math.max(3, (1.4 * h0) / (g.door.h * K)) };
}

/** Live weather for Lahore from Open-Meteo (free, no key), kept for half an hour. Anything unexpected means clear skies. */
async function lahoreWeather(): Promise<Weather> {
  const KEY = "tb-wx";
  try {
    const c = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (c && Date.now() - c.t < 30 * 60 * 1000) return c.w;
  } catch {}
  try {
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=31.52&longitude=74.35&current=weather_code");
    const code = Number(((await r.json()) as { current?: { weather_code?: number } })?.current?.weather_code);
    // WMO codes: 0-1 clear, 2-3 cloud, 45-48 fog, 51-67 and 80-99 rain or storms, 71-77 snow (shown as cloud)
    const w: Weather = code === 45 || code === 48 ? "fog" : (code >= 51 && code <= 67) || code >= 80 ? "rain" : code >= 2 ? "cloudy" : "clear";
    try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), w })); } catch {}
    return w;
  } catch { return "clear"; }
}
const PETALS = [[52, 15, 3, 0.9], [71, 19, 11, 0.7], [44, 14, 6, 1.1], [86, 21, 15, 0.8], [63, 17, 9, 1.2], [93, 13, 1, 0.75], [57, 22, 18, 1]];
const CLOUDS = [[4, 140, 30, 1], [13, 190, 120, 0.7], [1, 160, 80, 0.85]];
const MORE_CLOUDS = [[8, 120, 60, 1.2], [2, 170, 10, 1.4], [16, 150, 100, 1], [6, 210, 150, 1.3]];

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
 *  whole entry as a short animation (the door opens, you glide in), then the page lands on the products. It plays once a visit;
 *  after that the page scrolls normally, though tapping the door still walks you in. */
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

export default function ShopFront({ art, banners: all = [], notice = "", whatsapp = "", look = "classic", timeMode = "auto", weatherMode = "auto" }: {
  art: StreetArt; banners?: BannerData[]; notice?: string; whatsapp?: string; look?: Look; timeMode?: string; weatherMode?: string;
}) {
  // the street arrives already drawn (see street-art.ts); its unchanging stretches are cached picture files from scripts/street.ts
  const G = GEO[look] ?? GEO.classic;
  const geo = useRef(G);
  geo.current = G;
  // the street's life (people, traffic, birds) joins once the page has loaded and the phone is idle
  const [alive, setAlive] = useState(false);
  useEffect(() => {
    let idle = 0, timer = 0;
    const go = () => { const ric = (window as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback; if (ric) idle = ric(() => setAlive(true), { timeout: 2500 }); else timer = window.setTimeout(() => setAlive(true), 400); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
    return () => { window.removeEventListener("load", go); if (idle) (window as { cancelIdleCallback?: (n: number) => void }).cancelIdleCallback?.(idle); clearTimeout(timer); };
  }, []);
  const placeLife = useRef(() => layoutRef.current()).current;
  const light = useRef<HTMLSpanElement>(null);
  // Shop now: a plain click opens the door first, then the shop page loads (new-tab and modified clicks behave as usual)
  const walkTo = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    enterRef.current("/shop");
  };
  const fixedTime = (["morning", "evening", "night"] as const).find((t) => t === timeMode);
  const [time, setTime] = useState<Time>(fixedTime ?? "morning");
  const fixedWeather = (["clear", "cloudy", "rain", "fog"] as const).find((w) => w === weatherMode);
  const [weather, setWeather] = useState<Weather>(fixedWeather ?? "clear");
  useEffect(() => {
    if (fixedWeather) { setWeather(fixedWeather); return; }
    let live = true;
    void lahoreWeather().then((w) => { if (live) setWeather(w); });
    return () => { live = false; };
  }, [fixedWeather]);
  const walk = useRef<HTMLElement>(null), cam = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null);
  const doorWrap = useRef<HTMLAnchorElement>(null), door = useRef<SVGSVGElement>(null), bladeWrap = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null), hint = useRef<HTMLDivElement>(null), grain = useRef<HTMLCanvasElement>(null);
  const enterRef = useRef<(to?: string) => void>(() => {});
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;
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
  useEffect(() => { layoutRef.current(); }, [hasBoard, look]);
  useEffect(() => {
    if (banners.length < 2) return;
    const t = setInterval(() => setBi((n) => (n + 1) % banners.length), 6000);
    return () => clearInterval(t);
  }, [banners.length]);
  const timeRef = useRef<Time>("morning");
  const toneRef = useRef<() => void>(() => {});

  useEffect(() => {
    const update = () => { const t = fixedTime ?? lahoreTime(); timeRef.current = t; setTime(t); toneRef.current(); };
    update();
    const id = setInterval(update, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, [fixedTime]);

  useEffect(() => {
    const W = walk.current, C = cam.current, Sv = svg.current, DW = doorWrap.current, D = door.current, BW = bladeWrap.current;
    const V = veil.current, Hn = hint.current, G = grain.current;
    if (!W || !C || !Sv || !DW || !D || !BW || !V || !Hn || !G) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let maxZoom = 5, hdr = 0;
    const layout = () => {
      const f = fitStreet(W, geo.current, look, GULBERG.box);
      if (f) ({ maxZoom, hdr } = f);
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
    // Once you have walked in this visit, scrolling back up and down again is just scrolling.
    const ENTERED = "tb-entered";
    let armed = true;

    // The entry runs on the graphics chip (Web Animations on transform and opacity), so it stays smooth whatever the page is doing.
    // With a destination (the Shop now buttons) the door opens the same way and the next page loads behind the veil.
    const enter = async (to?: string) => {
      if (entering) return;
      entering = true; armed = false;
      unlockAudio();
      if (reduce) { if (to) routerRef.current.push(to); else window.scrollTo({ top: productsTop(), behavior: "smooth" }); entering = false; return; }
      if (to) routerRef.current.prefetch(to);
      chime();
      Hn.style.opacity = "0";
      const zoomFrames = Array.from({ length: 11 }, (_, i) => ({ transform: `scale(${Math.pow(maxZoom, i / 10).toFixed(4)})` }));
      // the door swings in and warm light from the shop spills out; the street's passers-by step aside as the camera goes in
      const doorAnim = D.animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(-8deg)", offset: 0.18 }, { transform: "rotateY(-104deg)" }], { duration: 520, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" });
      const L = light.current, lifeEl = W.querySelector<HTMLElement>('[data-p="life"]');
      const lightAnim = L?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, delay: 90, easing: "ease-out", fill: "forwards" });
      const lifeAnim = lifeEl?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 160, fill: "forwards" });
      const camAnim = C.animate(zoomFrames, { duration: 640, delay: 200, easing: "cubic-bezier(.6,0,.3,1)", fill: "forwards" });
      V.style.visibility = "visible";
      const veilIn = V.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 640, easing: "ease-in", fill: "forwards" });
      setTimeout(() => chime(true), 600);
      await Promise.all([veilIn.finished, camAnim.finished]).catch(() => {});
      try { sessionStorage.setItem(ENTERED, "1"); } catch {}
      if (to) {
        // the shop page replaces this one under the veil; if it is slow, the veil simply waits
        routerRef.current.push(to);
        setTimeout(() => { doorAnim.cancel(); camAnim.cancel(); lightAnim?.cancel(); lifeAnim?.cancel(); Hn.style.opacity = ""; veilIn.cancel(); V.style.visibility = "hidden"; entering = false; }, 4000);
        return;
      }
      // Behind the veil: jump to the products and put the shop back as it was for anyone scrolling up later.
      window.scrollTo({ top: productsTop(), behavior: "instant" as ScrollBehavior });
      doorAnim.cancel(); camAnim.cancel(); lightAnim?.cancel(); lifeAnim?.cancel();
      Hn.style.opacity = "";
      const out = V.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease-out", fill: "forwards" });
      await out.finished.catch(() => {});
      veilIn.cancel(); out.cancel();
      V.style.visibility = "hidden";
      entering = false; tone();
    };
    // Walking in always lands in the shop: the same page as the Shop now buttons, with its occasions and filters.
    enterRef.current = (to) => void enter(to ?? "/shop");

    // A scroll down while the shop fills the screen plays the entry and walks you into the shop page, instead of a plain scroll.
    const shopInView = () => { const r = W.getBoundingClientRect(); return r.top > -40 && r.top < window.innerHeight * 0.5; };
    const takeOver = (e: Event) => {
      if (entering) { if (e.cancelable) e.preventDefault(); return true; }
      if (!armed || !shopInView()) return false;
      if (e.cancelable) e.preventDefault();
      void enter("/shop");
      return true;
    };
    const onWheel = (e: WheelEvent) => { if (e.deltaY > 0 || entering) takeOver(e); };
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0]?.clientY ?? 0; };
    const onTouchMove = (e: TouchEvent) => { const dy = touchY - (e.touches[0]?.clientY ?? touchY); if (dy > 6 || entering) takeOver(e); };
    const onKey = (e: KeyboardEvent) => { if (["ArrowDown", "PageDown", " ", "Spacebar"].includes(e.key) && !(e.target as HTMLElement)?.closest?.("input,textarea,select,button,[role=button]")) takeOver(e); };
    // Back at the top of the page, the next scroll down opens the door again.
    const onScroll = () => { if (window.scrollY < 4 && !entering) armed = true; };

    layoutRef.current = layout;
    layout();
    armed = shopInView() && window.scrollY < 4;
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
    <section ref={walk} className={`${s.walk} ${paint.variable} ${hand.variable} ${flexFont.variable}`} data-time={time} data-weather={weather} suppressHydrationWarning data-look={look} aria-label="The Bouquets shop front">
      <h1 className="sr-only">The Bouquets: flowers, cakes and gifts, made by hand in Lahore</h1>
      <div className={s.pin}>
        <div className={s.intro}>
          <div ref={cam} className={s.cam} data-p="cam" suppressHydrationWarning>
            <div className={`${s.sky} ${s.skyM}`} /><div className={`${s.sky} ${s.skyE}`} /><div className={`${s.sky} ${s.skyN}`} /><div className={`${s.sky} ${s.skyC}`} />
            <div className={s.sun} /><div className={s.stars} /><div className={s.moon} />
            {(weather === "cloudy" || weather === "rain" ? [...CLOUDS, ...MORE_CLOUDS] : CLOUDS).map(([top, dur, delay, sc], i) => (
              <div key={i} className={s.cloud} style={{ top: `${top}%`, animationDuration: `${dur}s`, animationDelay: `-${delay}s`, scale: String(sc) }} />
            ))}
            <svg ref={svg} data-p="scene" suppressHydrationWarning className={s.scene} viewBox="410 -428 780 1300" aria-hidden dangerouslySetInnerHTML={{ __html: art.scene }} />
            {/* a real link, so a tap before the page's code has loaded still goes into the shop */}
            <a href="/shop" ref={doorWrap} data-p="door" suppressHydrationWarning className={`${s.ovl} ${s.doorWrap}`} aria-label="Open the door and step inside"
              onClick={(e) => { e.preventDefault(); enterRef.current(); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enterRef.current(); } }}>
              <span ref={light} className={s.inside} aria-hidden />
              <svg ref={door} className={s.door} viewBox={`0 0 ${G.door.w} ${G.door.h}`} aria-hidden dangerouslySetInnerHTML={{ __html: art.door }} />
            </a>
            {/* people and traffic pass in front of the door, not behind it */}
            {look === "gulberg" && alive && <GulbergLife crowns={art.trees} onMount={placeLife} />}
            <div ref={bladeWrap} data-p="blade" suppressHydrationWarning className={s.ovl} aria-hidden><svg className={s.blade} viewBox={`0 0 ${G.blade.w} ${G.blade.h}`} dangerouslySetInnerHTML={{ __html: art.blade }} /></div>
            {notice && (
              <div ref={flex} data-p="flex" suppressHydrationWarning className={`${s.board} ${s.notice}`} style={{ "--paper": "#24392d", "--ink": "#f6efdf", "--accent": "#e2c27f" } as React.CSSProperties}>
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
                <div ref={board} data-p="board" suppressHydrationWarning className={s.board} data-flex={flex ? "" : undefined} style={{ "--paper": c.paper, "--ink": c.ink, "--accent": c.accent } as React.CSSProperties}>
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
            {art.bougain && <svg className={s.bougain} viewBox="0 0 500 420" aria-hidden dangerouslySetInnerHTML={{ __html: art.bougain }} />}
          </div>
        </div>
        {/* weather over the whole view: rain streaks and drifting fog (they don't zoom with the walk-in) */}
        {weather === "rain" && <div className={s.rain} aria-hidden><i /><i /></div>}
        {weather === "fog" && <div className={s.fog} aria-hidden><i /><i /></div>}
        <canvas ref={grain} className={s.grain} aria-hidden />
        <div className={s.vig} aria-hidden />
        <div className={s.petals} aria-hidden>
          {PETALS.map(([left, dur, delay, sc], i) => (
            <i key={i} className={s.petal} style={{ left: `${left}%`, animationDuration: `${dur}s`, animationDelay: `-${delay}s`, scale: String(sc) }} />
          ))}
        </div>
        <div ref={hint} className={s.hint}>
          <span className={s.hintRow}>
            <span className={s.pill} aria-hidden><span className={s.pillLong}>Scroll or tap the door to <b>step inside</b></span><span className={s.pillShort}>Tap the door to <b>go in</b></span></span>
            <Link href="/shop" prefetch className={s.deskShop} onClick={walkTo}>Shop now →</Link>
          </span>
          <span className={s.chev} aria-hidden />
        </div>
      </div>
      {/* Phones: say what the shop is and give the two ways to order on the first screen, under a shorter street scene. */}
      <div className={s.phoneBar}>
        <p className={s.barTitle}>Fresh flowers and cakes, <em>delivered</em> across Lahore</p>
        <div className={s.barBtns}>
          <Link href="/shop" prefetch className={`${s.barBtn} ${s.gold}`} onClick={walkTo}>Shop now</Link>
          {whatsapp
            ? <a href={waLink(whatsapp, "Hi The Bouquets! I'd like to place an order.")} target="_blank" rel="noreferrer" className={`${s.barBtn} ${s.line}`}>Order on WhatsApp</a>
            : <Link href="/make-your-own" className={`${s.barBtn} ${s.line}`}>Make your own</Link>}
        </div>
      </div>
      <div ref={veil} className={s.veil} aria-hidden />
      {/* Runs as soon as this HTML arrives, before the page's code has loaded: frames the street for this screen and, when the
          clock decides, sets the time of day, so the first frame is already the right one. The page arrives hidden behind the
          loader at first, so it tries again each frame until the street is on screen. */}
      <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `(function(){try{var W=document.currentScript.parentElement,fit=${fitStreet.toString()},n=0,go=function(){if(!fit(W,${JSON.stringify(G)},${JSON.stringify(look)},${JSON.stringify(GULBERG.box)})&&n++<90)requestAnimationFrame(go)};go();${fixedTime ? "" : `var t=(${lahoreTime.toString()})();W.setAttribute("data-time",t);document.documentElement.dataset.shopTone=t;`}}catch(e){}})()` }} />
    </section>
  );
}
