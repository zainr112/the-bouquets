"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Caveat, Mirza } from "next/font/google";
import { shopArt, type Pic } from "./shopfront-art";
import s from "./ShopFront.module.css";

const paint = Mirza({ subsets: ["arabic", "latin"], weight: ["600", "700"], variable: "--font-paint", display: "swap" });
const hand = Caveat({ subsets: ["latin"], weight: ["700"], variable: "--font-hand", display: "swap" });

type Time = "morning" | "evening" | "night";
const PETALS = [[52, 15, 3, 0.9], [71, 19, 11, 0.7], [44, 14, 6, 1.1], [86, 21, 15, 0.8], [63, 17, 9, 1.2], [93, 13, 1, 0.75], [57, 22, 18, 1]];
const CLOUDS = [[4, 140, 30, 1], [13, 190, 120, 0.7], [1, 160, 80, 0.85]];

/** The shop's look follows the Lahore clock: morning sun, golden evening, lamps at night. */
function lahoreTime(): Time {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Karachi" }).format(new Date()));
  return h >= 6 && h < 16 ? "morning" : h >= 16 && h < 19 ? "evening" : "night";
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Gentler at both ends than the cubic, for the long glide toward the door. */
const sine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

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

/** The home page opens on a vintage flower shop on a Lahore lane. Scrolling, or a tap on the door, walks you in. */
export default function ShopFront({ pics }: { pics: Pic[] }) {
  const art = useMemo(() => shopArt(pics), [pics]);
  const [time, setTime] = useState<Time>("morning");
  const walk = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null), cam = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null);
  const doorWrap = useRef<HTMLDivElement>(null), door = useRef<SVGSVGElement>(null), bladeWrap = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null), welcome = useRef<HTMLDivElement>(null), hint = useRef<HTMLDivElement>(null), grain = useRef<HTMLCanvasElement>(null);
  const glide = useRef<() => void>(() => {});
  const timeRef = useRef<Time>("morning");
  const toneRef = useRef<(p: number) => void>(() => {});

  useEffect(() => {
    const update = () => { const t = lahoreTime(); timeRef.current = t; setTime(t); toneRef.current(-1); };
    update();
    const id = setInterval(update, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const W = walk.current, Pn = pin.current, C = cam.current, Sv = svg.current, DW = doorWrap.current, D = door.current, BW = bladeWrap.current;
    const Lt = light.current, Wl = welcome.current, Hn = hint.current, G = grain.current;
    if (!W || !Pn || !C || !Sv || !DW || !D || !BW || !Lt || !Wl || !Hn || !G) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let K = 1, vb = { x: 0, y: 0, w: 1600, h: 900 }, maxZoom = 5, hdr = 0;
    const place = (el: HTMLElement, x: number, y: number, w: number, h: number) =>
      Object.assign(el.style, { left: `${(x - vb.x) * K}px`, top: `${(y - vb.y) * K}px`, width: `${w * K}px`, height: `${h * K}px` });

    // Fit the street to the screen: phones see the whole house, wide screens see the neighbours too.
    const layout = () => {
      hdr = (document.querySelector("header") as HTMLElement | null)?.offsetHeight ?? 0;
      W.style.setProperty("--hdr", `${hdr}px`);
      const w0 = C.clientWidth, h0 = C.clientHeight, a = w0 / h0;
      const w = Math.min(1800, Math.max(780, 900 * a)), h = w / a;
      vb = { x: 800 - w / 2, y: 872 - h, w, h };
      K = w0 / w;
      Sv.setAttribute("viewBox", `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
      place(DW, 748, 522, 104, 268);
      place(BW, 1136, 454, 48, 62);
      C.style.transformOrigin = `${(800 - vb.x) * K}px ${(650 - vb.y) * K}px`;
      maxZoom = Math.max(3, (1.35 * h0) / (268 * K));
      paintGrain(G);
    };

    let cur = 0, target = 0, running = false, last = 0, rung = false, greeted = false, inScene: boolean | null = null;
    // While the street is on screen the site header takes on its time of day; once inside, it goes back to cream.
    const tone = (p: number) => {
      const on = (p < 0 ? cur : p) < 0.66;
      if (on === inScene && p >= 0) return;
      inScene = on;
      if (on) document.documentElement.dataset.shopTone = timeRef.current;
      else delete document.documentElement.dataset.shopTone;
    };
    toneRef.current = tone;
    const progress = () => {
      const r = W.getBoundingClientRect();
      return clamp((hdr - r.top) / (r.height - Pn.clientHeight));
    };
    const draw = (p: number) => {
      // The door opens first, the walk toward it overlaps, and the light comes up as you reach it.
      const open = sine(clamp(p / 0.26)), zoom = sine(clamp((p - 0.1) / 0.68)), fade = sine(clamp((p - 0.58) / 0.28)), w = sine(clamp((p - 0.74) / 0.18));
      D.style.transform = `rotateY(${(-98 * open).toFixed(2)}deg)`;
      // Zooming by a constant ratio per step feels even all the way in; a straight line speeds up near the end.
      C.style.transform = reduce ? "" : `scale(${Math.pow(maxZoom, zoom).toFixed(4)})`;
      Lt.style.opacity = fade.toFixed(3);
      G.style.opacity = (1 - fade).toFixed(3);
      Wl.style.opacity = w.toFixed(3);
      Wl.style.transform = `translateY(calc(-50% + ${((1 - w) * 24).toFixed(1)}px))`;
      Hn.style.opacity = (1 - clamp(p / 0.08)).toFixed(3);
      if (open > 0.15 && !rung) { rung = true; chime(); }
      if (w > 0.5 && !greeted) { greeted = true; chime(true); }
      if (p < 0.02) { rung = false; greeted = false; }
      tone(p);
    };
    // Scroll is eased toward, so the walk in glides even on a jumpy trackpad or a flick on a phone.
    const tick = (t: number) => {
      const dt = Math.min(64, t - (last || t));
      last = t;
      cur += (target - cur) * (1 - Math.pow(0.89, dt / 16.7));
      if (Math.abs(target - cur) < 0.0004) cur = target;
      draw(cur);
      if (cur !== target) requestAnimationFrame(tick);
      else { running = false; last = 0; }
    };
    // One tap (or scrolling far enough) plays the whole entry: through the door, a moment on "come in", then down to the products.
    let autoplaying = false, advanced = false, raf = 0, hold = 0;
    const animateTo = (to: number, dur: number, done?: () => void) => {
      const from = window.scrollY, t0 = performance.now();
      const step = (t: number) => {
        const k = clamp((t - t0) / dur);
        window.scrollTo(0, from + (to - from) * sine(k));
        if (k < 1) raf = requestAnimationFrame(step);
        else done?.();
      };
      raf = requestAnimationFrame(step);
    };
    const walkEnd = () => window.scrollY + W.getBoundingClientRect().bottom - Pn.clientHeight - hdr;
    const productsTop = () => {
      const next = W.nextElementSibling as HTMLElement | null;
      return next ? window.scrollY + next.getBoundingClientRect().top - hdr : walkEnd();
    };
    const stopAuto = () => {
      if (!autoplaying) return;
      autoplaying = false;
      cancelAnimationFrame(raf);
      clearTimeout(hold);
    };
    const enter = () => {
      if (autoplaying) return;
      autoplaying = advanced = true;
      unlockAudio();
      if (!rung) { rung = true; chime(); }
      animateTo(walkEnd(), 500 + 2000 * (1 - cur), () => {
        hold = window.setTimeout(() => animateTo(productsTop(), 1000, () => { autoplaying = false; }), 800);
      });
    };
    // Scrolling back up, a new touch or a key press hands control back to the visitor.
    const onWheel = (e: WheelEvent) => { if (e.deltaY < 0) stopAuto(); };
    const onKey = (e: KeyboardEvent) => { if (e.key !== "Enter" && e.key !== " ") stopAuto(); };
    const onScroll = () => {
      const before = target;
      target = progress();
      if (!running) { running = true; requestAnimationFrame(tick); }
      if (target < 0.3) advanced = false;
      if (!advanced && !autoplaying && target > before && target >= 0.7 && target < 1) enter();
    };
    const onResize = () => { layout(); target = cur = progress(); draw(cur); };

    glide.current = enter;

    layout();
    cur = target = progress();
    draw(cur);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", stopAuto, { passive: true });
    window.addEventListener("keydown", onKey);
    const unlock = ["pointerdown", "keydown", "touchend"] as const;
    unlock.forEach((e) => window.addEventListener(e, unlockAudio, { passive: true }));
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", stopAuto);
      window.removeEventListener("keydown", onKey);
      stopAuto();
      unlock.forEach((e) => window.removeEventListener(e, unlockAudio));
      delete document.documentElement.dataset.shopTone;
    };
  }, []);

  return (
    <section ref={walk} className={`${s.walk} ${paint.variable} ${hand.variable}`} data-time={time} aria-label="The Bouquets shop front">
      <h1 className="sr-only">The Bouquets: flowers, cakes and gifts, made by hand in Lahore</h1>
      <div ref={pin} className={s.pin}>
        <div className={s.intro}>
          <div ref={cam} className={s.cam}>
            <div className={`${s.sky} ${s.skyM}`} /><div className={`${s.sky} ${s.skyE}`} /><div className={`${s.sky} ${s.skyN}`} />
            <div className={s.sun} /><div className={s.stars} /><div className={s.moon} />
            {CLOUDS.map(([top, dur, delay, sc], i) => (
              <div key={i} className={s.cloud} style={{ top: `${top}%`, animationDuration: `${dur}s`, animationDelay: `-${delay}s`, scale: String(sc) }} />
            ))}
            <svg ref={svg} className={s.scene} viewBox="410 -428 780 1300" aria-hidden dangerouslySetInnerHTML={{ __html: art.scene }} />
            <div ref={doorWrap} className={`${s.ovl} ${s.doorWrap}`} role="button" tabIndex={0} aria-label="Open the door and step inside"
              onClick={() => glide.current()} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); glide.current(); } }}>
              <svg ref={door} className={s.door} viewBox="0 0 104 268" aria-hidden dangerouslySetInnerHTML={{ __html: art.door }} />
            </div>
            <div ref={bladeWrap} className={s.ovl} aria-hidden><svg className={s.blade} viewBox="0 0 48 62" dangerouslySetInnerHTML={{ __html: art.blade }} /></div>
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
        <div ref={light} className={s.light} aria-hidden />
        <div ref={welcome} className={s.welcome} aria-hidden>
          <p className={s.come}>come in</p>
          <span className={s.urdu} lang="ur" dir="rtl">خوش آمدید</span>
        </div>
        <div ref={hint} className={s.hint} aria-hidden>
          <span className={s.pill}>Scroll or tap the door to <b>step inside</b></span>
          <span className={s.chev} />
        </div>
      </div>
    </section>
  );
}
