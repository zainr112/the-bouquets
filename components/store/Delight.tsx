"use client";
import { useEffect, useRef, useState } from "react";
import { Bloom } from "./Doodles";
import { Mirza } from "next/font/google";

const urdu = Mirza({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-urdu-hello", display: "swap" });

const PETALS = ["#eba7ab", "#d9767d", "#f1cd6b", "#f4c6c2", "#c4545b"];
const CLICKABLE = "a, button, summary, select, label, [role=button]";
/** Remembered for this visit only, so every visit (new tab or later day) starts with a welcome. */
const WELCOME_KEY = "tb-welcomed-visit";

function calm() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A small spray of petals (and one tiny bloom) from a point on the screen. */
export function petalBurst(x: number, y: number, count = 8) {
  if (typeof window === "undefined" || calm()) return;
  const spawn = (el: HTMLElement, frames: Keyframe[], ms: number) => {
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    el.animate(frames.map((k, i) => (i < frames.length - 1 ? { easing: i === 0 ? "cubic-bezier(.22,1,.36,1)" : "ease-in", ...k } : k)), { duration: ms, fill: "forwards" }).onfinish = () => el.remove();
  };
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "tb-petal";
    const s = 8 + Math.random() * 7;
    el.style.width = `${s}px`;
    el.style.height = `${s * 1.35}px`;
    el.style.background = PETALS[i % PETALS.length];
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.6;
    const d = 26 + Math.random() * 30;
    const r0 = Math.random() * 360;
    spawn(el, [
      { transform: `translate(-50%,-50%) rotate(${r0}deg) scale(.3)`, opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d * 0.8}px), calc(-50% + ${Math.sin(a) * d * 0.8}px)) rotate(${r0 + 90}deg) scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 22}px)) rotate(${r0 + 160}deg) scale(.9)`, opacity: 0 },
    ], 900 + Math.random() * 300);
  }
  const bloom = document.createElement("span");
  bloom.className = "tb-petal tb-petal-bloom";
  bloom.innerHTML = `<svg viewBox="0 0 40 40" width="18" height="18">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="20" cy="11" rx="7" ry="9.5" fill="#f3d3cf" stroke="#c98482" stroke-width="1.4" transform="rotate(${a} 20 20)"/>`).join("")}<circle cx="20" cy="20" r="5" fill="#e7b75f"/></svg>`;
  spawn(bloom, [
    { transform: "translate(-50%,-50%) scale(.2) rotate(0deg)", opacity: 1 },
    { transform: "translate(-50%,-50%) scale(1.15) rotate(40deg)", opacity: 1, offset: 0.45 },
    { transform: "translate(-50%,-120%) scale(.9) rotate(70deg)", opacity: 0 },
  ], 800);
}

/** A single stemmed flower, drawn like the rest of the site's doodles. */
function GiftFlower() {
  const petals = [0, 60, 120, 180, 240, 300];
  return (
    <svg viewBox="0 0 120 220" className="h-full w-full overflow-visible" aria-hidden>
      {/* stem and leaves */}
      <path d="M60 70 C58 110 64 150 58 214" fill="none" stroke="#4b7a5c" strokeWidth="3" strokeLinecap="round" />
      <path className="tb-gift-leaf" d="M60 132 C40 120 26 126 20 140 C36 146 50 142 60 132 Z" fill="#7fa58a" stroke="#4b7a5c" strokeWidth="1.4" />
      <path className="tb-gift-leaf tb-gift-leaf-r" d="M61 160 C80 146 96 150 102 164 C86 172 72 168 61 160 Z" fill="#7fa58a" stroke="#4b7a5c" strokeWidth="1.4" />
      {/* ribbon */}
      <g transform="translate(60 184)" fill="#c4545b" stroke="#8e2f36" strokeWidth="1">
        <path d="M0 0 C-9 -8 -18 -3 -14 3 C-11 7 -4 4 0 0 Z" />
        <path d="M0 0 C9 -8 18 -3 14 3 C11 7 4 4 0 0 Z" />
        <path d="M-1 1 L-7 17 L-3 16 L0 2 M1 1 L7 17 L3 16 L0 2" />
        <circle r="2.4" />
      </g>
      {/* bloom */}
      <g className="tb-gift-bloom">
        {petals.map((r) => (
          <ellipse key={r} cx="60" cy="38" rx="15" ry="22" fill="#f4c6c2" stroke="#c98482" strokeWidth="1.6" transform={`rotate(${r} 60 60)`} />
        ))}
        {petals.map((r) => (
          <ellipse key={`i${r}`} cx="60" cy="48" rx="8" ry="12" fill="#eba7ab" stroke="#c98482" strokeWidth="1.1" transform={`rotate(${r + 30} 60 60)`} />
        ))}
        <circle cx="60" cy="60" r="8" fill="#f1cd6b" stroke="#9c7a2e" strokeWidth="1.2" />
        <circle cx="57" cy="57" r="1.4" fill="#9c7a2e" /><circle cx="63" cy="59" r="1.2" fill="#9c7a2e" /><circle cx="59" cy="63" r="1.2" fill="#9c7a2e" />
      </g>
    </svg>
  );
}

/** Store-wide touches: petals on every click, and a short welcome note in Urdu as each visit begins. */
export default function Delight() {
  const [welcome, setWelcome] = useState(false);
  // Phones show it just under the header, so it never covers the Shop now buttons at the bottom of the first screen.
  const [top, setTop] = useState<number | null>(null);
  const flower = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = (e.target as Element | null)?.closest?.(CLICKABLE) as HTMLElement | null;
      if (!t || t.matches(":disabled")) return;
      if (e.detail === 0 || (e.clientX === 0 && e.clientY === 0)) {
        const r = t.getBoundingClientRect(); // keyboard: burst from the middle of the control
        petalBurst(r.left + r.width / 2, r.top + r.height / 2);
      } else petalBurst(e.clientX, e.clientY);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    let seen = true;
    try { seen = !!sessionStorage.getItem(WELCOME_KEY); } catch {}
    if (seen) return;
    const show = setTimeout(() => {
      try { sessionStorage.setItem(WELCOME_KEY, "1"); } catch {}
      if (window.matchMedia("(max-width: 767px)").matches) {
        const h = document.querySelector("header")?.getBoundingClientRect().bottom ?? 64;
        setTop(Math.max(12, h) + 40); // room for the flower that peeks over the card
      }
      setWelcome(true);
    }, 500);
    return () => clearTimeout(show);
  }, []);

  useEffect(() => {
    if (!welcome) return;
    const burst = setTimeout(() => {
      const r = flower.current?.getBoundingClientRect();
      if (r) petalBurst(r.left + r.width / 2, r.top + r.height * 0.3, 6);
    }, 500);
    const hide = setTimeout(() => setWelcome(false), 2800);
    return () => { clearTimeout(burst); clearTimeout(hide); };
  }, [welcome]);

  if (!welcome) return null;
  return (
    <div className={`tb-hello ${urdu.variable} fixed left-4 z-[60] max-w-[calc(100%-2rem)] ${top == null ? "bottom-4" : ""}`} style={top == null ? undefined : { top }}
      role="status" onClick={() => setWelcome(false)}>
      <div className="relative rounded-[14px] border border-gold-500/40 bg-cream-50/95 py-3 pl-5 pr-14 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.35)]">
        <div ref={flower} className="tb-hello-flower absolute -right-3 -top-9 h-[78px] w-[44px]"><GiftFlower /></div>
        <p dir="rtl" lang="ur" className="text-right font-[family-name:var(--font-urdu-hello)] text-[22px] font-bold leading-[1.5] text-wine-800">دی بوکیز میں خوش آمدید</p>
        <p dir="rtl" lang="ur" className="text-right font-[family-name:var(--font-urdu-hello)] text-[14px] leading-[1.5] text-forest-900/70">محبت سے بنے پھول، کیک اور تحفے</p>
      </div>
    </div>
  );
}

/** A soft shower of petals across the top of the page, once. */
export function Celebrate() {
  useEffect(() => {
    const w = window.innerWidth;
    const timers = [0.2, 0.5, 0.8, 0.35, 0.65].map((f, i) => setTimeout(() => petalBurst(w * f, 140 + (i % 2) * 60, 10), 250 + i * 180));
    return () => timers.forEach(clearTimeout);
  }, []);
  return null;
}
