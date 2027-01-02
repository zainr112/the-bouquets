/** The added product's photo flies into the bag in the header. Resolves when it lands (at once if there is nothing to fly). */
export function flyToBag(from: Element | null | undefined): Promise<void> {
  if (typeof window === "undefined" || !from) return Promise.resolve();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const bag = [...document.querySelectorAll<HTMLElement>("[data-bag]")].find((b) => b.offsetParent !== null);
  const img = from instanceof HTMLImageElement ? from : from.querySelector("img");
  if (!bag || !img) return Promise.resolve();
  const a = img.getBoundingClientRect(), b = bag.getBoundingClientRect();
  if (!a.width) return Promise.resolve();
  const size = Math.min(a.width, a.height, 160);
  const ghost = document.createElement("img");
  ghost.src = img.currentSrc || img.src;
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "fixed", zIndex: "80", pointerEvents: "none", objectFit: "cover", borderRadius: "50%",
    left: `${a.left + a.width / 2 - size / 2}px`, top: `${a.top + a.height / 2 - size / 2}px`, width: `${size}px`, height: `${size}px`,
    boxShadow: "0 12px 30px rgba(17,26,21,.35)", border: "3px solid #fff",
  });
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const s = 34 / size;
  const anim = ghost.animate([
    { transform: "translate(0,0) scale(1)", opacity: 1 },
    { transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 60}px) scale(${(1 + s) / 2})`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.6 },
  ], { duration: 620, easing: "cubic-bezier(.5,0,.3,1)" });
  return anim.finished.then(() => {
    ghost.remove();
    bag.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
  }).catch(() => { ghost.remove(); });
}
