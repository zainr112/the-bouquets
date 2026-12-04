"use client";
import { useEffect, useState } from "react";
import { Bloom } from "./Doodles";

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

/** Store-wide touches: petals on every click and a one-time welcome note. */
export default function Delight() {
  const [welcome, setWelcome] = useState(false);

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
    const show = setTimeout(() => setWelcome(true), 900);
    return () => clearTimeout(show);
  }, []);

  useEffect(() => {
    if (!welcome) return;
    try { sessionStorage.setItem(WELCOME_KEY, "1"); } catch {}
    const hide = setTimeout(() => setWelcome(false), 9000);
    return () => clearTimeout(hide);
  }, [welcome]);

  if (!welcome) return null;
  return (
    <div className="tb-rise fixed inset-x-4 bottom-4 z-40 sm:inset-x-auto sm:left-6 sm:bottom-6 sm:w-[340px]" role="status">
      <div className="relative flex gap-4 border border-line bg-cream-50 p-5 pr-10 shadow-[0_10px_30px_-12px_rgba(27,42,34,0.25)]">
        <Bloom className="tb-spin-in h-10 w-10 shrink-0" />
        <div>
          <p className="font-script text-[30px] leading-none text-rose-700">Welcome, lovely</p>
          <p className="mt-2 text-[13px] leading-relaxed text-forest-900/70">Fresh flowers and little gifts, made with love in Lahore. Have a look around.</p>
        </div>
        <button onClick={() => setWelcome(false)} aria-label="Close welcome note" className="absolute right-2 top-2 grid h-8 w-8 place-items-center text-[20px] leading-none text-forest-900/40 hover:text-forest-900">&times;</button>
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
