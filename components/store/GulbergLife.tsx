/* Everything that moves on the Gulberg street: traffic both ways, people walking, pigeons, a kite, the flag, the trees,
   chai steam and rain ripples. Each thing is a small picture of its own that slides or sways as a whole (transform
   and opacity only), so the browser moves finished pictures around instead of redrawing the street. The parent
   places this layer over the street box; everything inside is positioned in percentages of that box. */
import { memo, useEffect } from "react";
import { GULBERG, toScene } from "./gulberg-geo";
import s from "./GulbergLife.module.css";

const B = GULBERG.box;
const K = 1.5625; // street units to scene units
const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

/* ---------- the pictures, in street units, each with its feet (or wheels) on y = 0 ---------- */
type Pic = { svg: string; vb: [number, number, number, number] };

/* ---------- the traffic: vehicles you see every day on a Lahore road, drawn side-on, front to the right ----------
   Each is designed in a frame 100 units long (wheels on y = 0) and scaled to its real length in street units. */
type Veh = { body: Pic; beam: Pic };
const f1 = (n: number) => +n.toFixed(2);

/** A wheel: tyre, rim and hub. `alloy` draws five silver spokes, otherwise a black steel rim with a small cap. */
function wheel(cx: number, r: number, alloy = false) {
  let s = `<circle cx="${cx}" cy="${-r}" r="${f1(r * 1.14)}" fill="#0d0f12"/><circle cx="${cx}" cy="${-r}" r="${r}" fill="#1b1c1f"/><circle cx="${cx}" cy="${-r}" r="${f1(r * 0.86)}" fill="none" stroke="#2c2e33" stroke-width="${f1(r * 0.08)}"/>`;
  if (alloy) {
    s += `<circle cx="${cx}" cy="${-r}" r="${f1(r * 0.62)}" fill="#c9ced4"/><circle cx="${cx}" cy="${-r}" r="${f1(r * 0.5)}" fill="#8e959d"/>`;
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; s += `<path d="M${cx} ${-r} L${f1(cx + Math.cos(a) * r * 0.58)} ${f1(-r + Math.sin(a) * r * 0.58)}" stroke="#dde1e5" stroke-width="${f1(r * 0.2)}" stroke-linecap="round"/>`; }
    s += `<circle cx="${cx}" cy="${-r}" r="${f1(r * 0.14)}" fill="#5c636b"/>`;
  } else s += `<circle cx="${cx}" cy="${-r}" r="${f1(r * 0.58)}" fill="#2a2c30"/><circle cx="${cx}" cy="${-r}" r="${f1(r * 0.3)}" fill="#b9bec4"/><circle cx="${cx}" cy="${-r}" r="${f1(r * 0.1)}" fill="#6d737a"/>`;
  return s;
}
/** The dark wheel arch cut into the body behind a wheel. */
const arch = (cx: number, r: number) => `<path d="M${f1(cx - r * 1.32)} ${f1(-r * 0.55)} A${f1(r * 1.32)} ${f1(r * 1.32)} 0 0 1 ${f1(cx + r * 1.32)} ${f1(-r * 0.55)} Z" fill="#101215"/>`;
const shade = (id: string, top: string, mid: string, bot: string) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".45" stop-color="${mid}"/><stop offset="1" stop-color="${bot}"/></linearGradient>`;
const glassG = (id: string) => `<linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#5d6b7a"/><stop offset=".5" stop-color="#27313c"/><stop offset="1" stop-color="#161c23"/></linearGradient>`;

/** Lights, drawn apart so they can fade in after dark: a small bright lamp, a soft pool on the road ahead, and red tail lights. */
function lights(id: string, L: number, front: [number, number], tail: [number, number], k: number): Pic {
  const s = `<defs><radialGradient id="${id}l"><stop offset="0" stop-color="#fffdf3"/><stop offset=".3" stop-color="#fff2cf" stop-opacity=".85"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="${id}r"><stop offset="0" stop-color="#ffe9bf" stop-opacity=".5"/><stop offset=".5" stop-color="#ffd690" stop-opacity=".16"/><stop offset="1" stop-color="#ffd690" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="${id}t"><stop offset="0" stop-color="#ff6a5a"/><stop offset=".35" stop-color="#ff2a22" stop-opacity=".55"/><stop offset="1" stop-color="#ff2a22" stop-opacity="0"/></radialGradient></defs>` +
    `<g transform="scale(${k})"><ellipse cx="${front[0] + 40}" cy="-1" rx="46" ry="5" fill="url(#${id}r)"/><circle cx="${front[0]}" cy="${front[1]}" r="6.5" fill="url(#${id}l)"/><circle cx="${tail[0]}" cy="${tail[1]}" r="6" fill="url(#${id}t)"/></g>`;
  return { svg: s, vb: [(tail[0] - 8) * k, -L * 0.62, (front[0] + 88 - tail[0] + 8) * k, L * 0.66] };
}

/** The small white family sedan seen everywhere in Pakistan: boxy, upright glass, little steel wheels. */
function sedanSmall(L: number, paint: string, id: string): Veh {
  const k = L / 100;
  let b = `<defs>${shade(`${id}p`, "#ffffff", paint, "#b9bdc2")}${glassG(`${id}g`)}</defs><g transform="scale(${k})">`;
  b += `<ellipse cx="0" cy="0.6" rx="54" ry="2.6" fill="#000" opacity=".4"/>`;
  b += `<path d="M-50 -6 L-50 -17.5 Q-50 -20.6 -46.5 -21 L-38 -21.6 L-31 -33.2 Q-30 -34.6 -27 -34.6 L10 -34.6 Q13 -34.6 14.2 -33 L22.5 -21.8 L46 -20.4 Q50 -19.8 50 -16 L50 -6 Z" fill="url(#${id}p)"/>`;
  b += arch(-31, 8) + arch(32, 8);
  b += `<path d="M-29.2 -31.6 L-36 -22.6 L20.6 -22.6 L12.6 -31.6 Z" fill="url(#${id}g)"/><path d="M-29.2 -31.6 L-33 -26.6 L-18 -31.6Z" fill="#fff" opacity=".16"/><rect x="-5" y="-32" width="2.6" height="9.6" fill="url(#${id}p)"/><rect x="-24" y="-32" width="1.8" height="9.6" fill="url(#${id}p)"/>`;
  b += `<path d="M-48 -19.6 H48" stroke="#fff" stroke-width=".7" opacity=".7"/><path d="M-3.6 -22 V-7 M21.5 -21.6 V-8 M-28 -21.6 V-8" stroke="#000" stroke-width=".45" opacity=".35"/><rect x="-10" y="-17.5" width="4" height="1.1" rx=".5" fill="#555"/><rect x="14" y="-17.5" width="4" height="1.1" rx=".5" fill="#555"/>`;
  b += `<path d="M19 -24.5 l3.4 -.2 l.4 2.6 h-3.2z" fill="#222"/><rect x="45.8" y="-12" width="5" height="6" rx="1" fill="#3a3d42"/><rect x="-51" y="-12" width="5" height="6" rx="1" fill="#3a3d42"/>`;
  b += `<rect x="46.6" y="-18.2" width="3.4" height="4.4" rx=".6" fill="#f2efe4"/><rect x="-50.2" y="-18.6" width="2.4" height="5" rx=".5" fill="#c4231d"/><rect x="-50.2" y="-13.8" width="2.4" height="1.6" fill="#e39b2d"/>`;
  b += `<path d="M-50 -7.2 H50" stroke="#000" stroke-width="1.2" opacity=".22"/>`;
  b += wheel(-31, 8) + wheel(32, 8) + `</g>`;
  return { body: { svg: b, vb: [-53 * k, -37 * k, 106 * k, 40 * k] }, beam: lights(id, L, [48, -16], [-49, -16], k) };
}

/** A modern family saloon: longer and lower, raked glass, silver alloys. */
function sedan(L: number, paint: string, id: string, hi = "#ffffff", lo = "#9ea3a8"): Veh {
  const k = L / 100;
  let b = `<defs>${shade(`${id}p`, hi, paint, lo)}${glassG(`${id}g`)}</defs><g transform="scale(${k})">`;
  b += `<ellipse cx="0" cy="0.6" rx="55" ry="2.6" fill="#000" opacity=".42"/>`;
  b += `<path d="M-50 -7.5 L-50.4 -17 Q-49.6 -22 -44 -23 L-33.6 -24.2 Q-26 -34.6 -16 -36.2 L5.6 -36.2 Q12 -35.6 17.4 -30.8 L27.4 -24.6 L44.4 -22.2 Q50.4 -21 50.4 -15.6 L50 -7.5 Z" fill="url(#${id}p)"/>`;
  b += arch(-31, 9.2) + arch(33, 9.2);
  b += `<path d="M-30.8 -25.2 Q-24 -33.8 -15.4 -34.4 L5.2 -34.4 Q10 -34 14 -30.2 L22.4 -25.2 Z" fill="url(#${id}g)"/><path d="M-30.8 -25.2 Q-27 -30 -23 -32.4 L-15 -25.2Z" fill="#fff" opacity=".14"/><path d="M-6.4 -34.4 L-5 -25 L-2.6 -25 L-4 -34.4Z" fill="#15181c"/>`;
  b += `<path d="M-49 -19.4 Q0 -21.6 49 -18.8" stroke="#fff" stroke-width=".8" fill="none" opacity=".55"/><path d="M-3.8 -24.6 V-8.4 M24 -24 Q25 -16 23.4 -8.6 M-29 -24 V-9" stroke="#000" stroke-width=".45" opacity=".35" fill="none"/><rect x="-10.6" y="-19.4" width="4.6" height="1" rx=".5" fill="#d9dde1"/><rect x="15.4" y="-19.2" width="4.6" height="1" rx=".5" fill="#d9dde1"/>`;
  b += `<path d="M24.6 -26.4 l3.6 -.4 l.6 2.6 h-3.6z" fill="#1a1d21"/><path d="M-50.2 -10.6 Q-48 -8 -40 -8 M50.2 -10.6 Q48 -8 41 -8" stroke="#000" stroke-width="1" opacity=".3" fill="none"/>`;
  b += `<path d="M41.6 -21.4 L49.6 -19.8 L50 -17 L42.4 -18.2Z" fill="#eef2f6"/><path d="M-50.4 -20.2 L-44 -22.2 L-44.2 -19 L-50.4 -18Z" fill="#b51b1b"/>`;
  b += `<path d="M-49.6 -9.2 H49.6" stroke="#000" stroke-width="1.4" opacity=".2"/>`;
  b += wheel(-31, 9.2, true) + wheel(33, 9.2, true) + `</g>`;
  return { body: { svg: b, vb: [-53 * k, -38.6 * k, 106 * k, 41.6 * k] }, beam: lights(id, L, [48, -19], [-49, -19], k) };
}

/** The boxy seven-seater van that does the school run, with a roof rack. */
function van(L: number, id: string): Veh {
  const k = L / 100;
  let b = `<defs>${shade(`${id}p`, "#fbfaf6", "#ebe7dd", "#b8b4aa")}${glassG(`${id}g`)}</defs><g transform="scale(${k})">`;
  b += `<ellipse cx="0" cy="0.6" rx="54" ry="2.8" fill="#000" opacity=".42"/>`;
  b += `<path d="M-50 -7 L-50 -50 Q-50 -54 -46 -54 L37 -54 Q42.4 -54 43.6 -49.6 L49 -30.4 Q50.4 -27 50.4 -22 L50 -7 Z" fill="url(#${id}p)"/>`;
  b += arch(-30, 8.4) + arch(31, 8.4);
  b += `<path d="M-47 -48.6 H-22 V-33 H-47Z M-19.6 -48.6 H5 V-33 H-19.6Z M7.6 -48.6 H34 L37 -33 H7.6Z" fill="url(#${id}g)"/><path d="M36.4 -48.6 L40.6 -48.6 L46.4 -32 L40 -32Z" fill="url(#${id}g)"/><path d="M-47 -48.6 L-42 -48.6 L-47 -40Z M-19.6 -48.6 L-14 -48.6 L-19.6 -40Z" fill="#fff" opacity=".15"/>`;
  b += `<path d="M-50 -27.6 H50" stroke="#7a2433" stroke-width="2.2"/><path d="M-50 -24.6 H50" stroke="#c9a96e" stroke-width=".9"/><path d="M-20.6 -49 V-8 M6.2 -49 V-8 M36 -31 V-8" stroke="#000" stroke-width=".5" opacity=".3"/><path d="M-20.6 -46 H5" stroke="#000" stroke-width=".5" opacity=".18"/>`;
  b += `<path d="M-44 -57.6 H34 M-40 -54 V-57.6 M-12 -54 V-57.6 M16 -54 V-57.6 M30 -54 V-57.6" stroke="#2e3136" stroke-width="1.4"/><rect x="47" y="-13" width="4" height="6" rx="1" fill="#3a3d42"/><rect x="-51" y="-13" width="4" height="6" rx="1" fill="#3a3d42"/>`;
  b += `<rect x="46.8" y="-22" width="3.4" height="4.6" rx=".6" fill="#f2efe4"/><rect x="-50.4" y="-24" width="2.4" height="6" rx=".5" fill="#c4231d"/>`;
  b += wheel(-30, 8.4) + wheel(31, 8.4) + `</g>`;
  return { body: { svg: b, vb: [-53 * k, -60 * k, 106 * k, 63 * k] }, beam: lights(id, L, [48.6, -20], [-49.4, -21], k) };
}

/** A Lahore auto rickshaw: green and white tub, black canvas hood, tassels along the roof, two passengers in the back. */
function rickshaw(L: number, id: string, body = "#1f7a4a"): Veh {
  const k = L / 100;
  let b = `<defs>${shade(`${id}p`, "#3fae72", body, "#0e4a2a")}${shade(`${id}h`, "#3a3a3a", "#1c1c1c", "#0c0c0c")}${glassG(`${id}g`)}</defs><g transform="scale(${k})">`;
  b += `<ellipse cx="0" cy="0.6" rx="52" ry="2.8" fill="#000" opacity=".42"/>`;
  // hood: roof and rounded back, open at the side
  b += `<path d="M41 -60 Q41 -67 33 -67 L-34 -67 Q-50 -67 -50 -50 L-50 -25 L-44 -25 L-44 -55 Q-44 -60 -38 -60 Z" fill="url(#${id}h)"/>`;
  b += `<path d="M-44 -60 H34 V-25 H-44Z" fill="#231f1b" opacity=".82"/>`;
  // passengers on the back bench, the driver up front
  b += `<path d="M-38 -25 V-40 Q-34 -46 -28 -45 L-26 -25Z" fill="#7a2f3d"/><circle cx="-32" cy="-50" r="4.4" fill="#c99a72"/><path d="M-37.4 -51 Q-32 -58 -26.6 -51 L-27 -44 Q-32 -42 -37 -45Z" fill="#e8b4c0"/>`;
  b += `<path d="M-24 -25 V-41 Q-20 -46 -14 -45 L-12 -25Z" fill="#e9e4d8"/><circle cx="-18.4" cy="-50" r="4.4" fill="#a8774f"/><path d="M-22.6 -52 Q-18.4 -56 -14.2 -52" stroke="#151515" stroke-width="2.4" fill="none"/>`;
  b += `<path d="M8 -27 V-44 Q12 -48 17 -47 L21 -30Z" fill="#3b4656"/><circle cx="13.6" cy="-51.4" r="4.2" fill="#b98a62"/><path d="M9.6 -53 Q13.6 -57.4 17.8 -53 L17.6 -51 H9.6Z" fill="#1a1a1a"/><path d="M19 -42 L28 -37" stroke="#3b4656" stroke-width="2.6" stroke-linecap="round"/>`;
  // windscreen and the front panel with its round headlamp
  b += `<path d="M34 -60 L40.6 -60 L44 -34 L36 -34Z" fill="url(#${id}g)" opacity=".9"/><path d="M34 -60 L37 -60 L37.6 -44Z" fill="#fff" opacity=".2"/>`;
  b += `<path d="M-46 -8 L-46 -26 L30 -26 Q38 -26 42 -32 L45 -34 Q48 -34 48 -30 L48.6 -14 Q48.8 -9 44 -8 Z" fill="url(#${id}p)"/>`;
  b += `<path d="M-46 -21 H44" stroke="#f4f1e8" stroke-width="1.8"/><path d="M-46 -17.6 H46" stroke="#e8c468" stroke-width="1"/><path d="M-46 -12 H47" stroke="#cfd4d8" stroke-width="1.2"/><path d="M-44 -30 H30" stroke="#cfd4d8" stroke-width="1"/>`;
  b += `<circle cx="46" cy="-24" r="2.6" fill="#f2efe4" stroke="#cfd4d8" stroke-width=".8"/><path d="M40 -60 l4 -4" stroke="#1c1c1c" stroke-width="1"/><circle cx="44.6" cy="-64.4" r="1.6" fill="#cfd4d8"/>`;
  // the tassels and stickers that make every rickshaw its own
  for (let i = 0; i < 14; i++) b += `<path d="M${-40 + i * 5.4} -60 l1.4 3.6 l1.4 -3.6z" fill="${["#e8c468", "#d63a3a", "#2f9bd6", "#f4f1e8"][i % 4]}"/>`;
  b += `<rect x="-49.6" y="-46" width="4.6" height="14" fill="#d63a3a"/><path d="M-49.6 -42 h4.6 M-49.6 -37 h4.6" stroke="#e8c468" stroke-width="1.2"/>`;
  b += wheel(-27, 7.4) + wheel(38, 7) + `</g>`;
  return { body: { svg: b, vb: [-53 * k, -70 * k, 106 * k, 73 * k] }, beam: lights(id, L, [46.4, -24], [-49, -30], k) };
}

/** A red 70cc motorbike with a husband in shalwar kameez and his wife side-saddle behind him. */
function bike(L: number, id: string): Veh {
  const k = L / 100;
  let b = `<defs>${shade(`${id}p`, "#f0504a", "#c8242e", "#7a1016")}</defs><g transform="scale(${k})">`;
  b += `<ellipse cx="0" cy="0.6" rx="52" ry="2.4" fill="#000" opacity=".4"/>`;
  for (const cx of [-33, 33]) {
    b += `<circle cx="${cx}" cy="-15" r="15" fill="none" stroke="#141414" stroke-width="3.4"/><circle cx="${cx}" cy="-15" r="12.6" fill="none" stroke="#8e959d" stroke-width=".8"/>`;
    for (let a = 0; a < 8; a++) { const t = (a / 8) * Math.PI; b += `<path d="M${f1(cx + Math.cos(t) * 12.4)} ${f1(-15 + Math.sin(t) * 12.4)} L${f1(cx - Math.cos(t) * 12.4)} ${f1(-15 - Math.sin(t) * 12.4)}" stroke="#aeb4ba" stroke-width=".45"/>`; }
    b += `<circle cx="${cx}" cy="-15" r="3" fill="#9aa1a8"/>`;
  }
  b += `<path d="M-33 -15 L-10 -26 L14 -26 L33 -15" stroke="#2a2a2a" stroke-width="3.4" fill="none"/><path d="M-38 -25 Q-30 -34 -18 -27 L-33 -15" stroke="#2a2a2a" stroke-width="2.6" fill="none"/>`;
  b += `<path d="M-20 -16 Q-4 -14 14 -16 L-38 -12" stroke="#c9ced4" stroke-width="2.6" fill="none" stroke-linecap="round"/><rect x="-6" y="-26" width="16" height="11" rx="2" fill="#3a3a3a"/>`;
  b += `<path d="M-4 -31 Q6 -39 20 -33 L22 -27 H-2Z" fill="url(#${id}p)"/><path d="M1 -34 Q8 -37 16 -34" stroke="#fff" stroke-width=".9" fill="none" opacity=".6"/><path d="M-30 -31 Q-16 -33 -3 -31 L-3 -28 H-30Z" fill="#161616"/>`;
  b += `<path d="M24 -40 L33 -15" stroke="#8e959d" stroke-width="2.6"/><path d="M20 -42 H30" stroke="#151515" stroke-width="2.6" stroke-linecap="round"/><circle cx="29" cy="-36" r="3.4" fill="#e6e9ec" stroke="#8e959d" stroke-width=".8"/><path d="M26 -21 Q33 -28 40 -21" fill="none" stroke="#c8242e" stroke-width="2.4"/><path d="M-44 -24 Q-36 -30 -26 -24" fill="none" stroke="#c8242e" stroke-width="2.4"/>`;
  // the rider
  b += `<path d="M-2 -31 L6 -22 L10 -8" stroke="#e9e6de" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M-10 -31 L-6 -54 L6 -53 L6 -31Z" fill="#f2f0ea"/><path d="M4 -50 L21 -42" stroke="#f2f0ea" stroke-width="3.4" stroke-linecap="round"/><circle cx="0" cy="-59" r="4.4" fill="#a8774f"/><path d="M-4.6 -60 Q0 -65.4 4.6 -60" stroke="#151515" stroke-width="2.6" fill="none"/>`;
  // his wife behind, side-saddle, in a pink dupatta
  b += `<path d="M-26 -30 L-29 -52 L-14 -53 L-13 -30Z" fill="#b8325a"/><path d="M-23 -30 l-1 14 M-17 -30 l-.5 14" stroke="#f3c6cf" stroke-width="2.8" stroke-linecap="round"/><circle cx="-21" cy="-57.4" r="4" fill="#c99a72"/><path d="M-27.4 -56 Q-21 -66 -14.6 -56 L-13 -40 Q-19 -38 -27.6 -42Z" fill="#f3c6cf" opacity=".95"/>`;
  b += `</g>`;
  return { body: { svg: b, vb: [-53 * k, -68 * k, 106 * k, 71 * k] }, beam: lights(id, L, [30.6, -36], [-40, -27], k) };
}

type Walker = { umbrellaArm?: boolean; coat: string; legs: string; skin: string; hair: string; longHair?: boolean; long?: boolean; shalwar?: boolean; dupatta?: string; dupHead?: boolean; hijab?: string; bag?: string; bouquet?: boolean; umbrella: string };
/** One pose of a walker; `pose` runs from -1 to 1 (which leg is forward). Four poses shown in turn make the walk. */
function walker(h: number, o: Walker, pose = 0): Pic {
  const u = h / 8, st = u * 0.9, a = f1(pose * 16);
  const leg = (cls: string, op = 1) => `<g class="${cls}" transform="rotate(${cls === "legA" ? a : -a} 0 ${f1(-u * 3.9)})"><path d="M0 ${-u * 3.9} L0 ${-u * 0.15}" stroke="${o.legs}" stroke-width="${u * 0.62}" stroke-linecap="round" opacity="${op}"/><ellipse cx="${u * 0.2}" cy="${-u * 0.1}" rx="${u * 0.45}" ry="${u * 0.2}" fill="#151515"/></g>`;
  let b = `<ellipse cx="0" cy="0" rx="${u * 1.4}" ry="${u * 0.28}" fill="#000" opacity=".3"/>`;
  b += `<g transform="translate(${-u * 0.3} 0)">${leg("legB", 0.85)}</g><g transform="translate(${u * 0.3} 0)">${leg("legA")}</g>`;
  if (o.shalwar) b += `<path d="M${-u * 0.9} ${-u * 2.1} L${-st * 0.7} ${-u * 0.6} L${st * 0.7} ${-u * 0.6} L${u * 0.9} ${-u * 2.1}Z" fill="${o.legs}" opacity=".85"/>`;
  const end = o.long ? -u * 2 : -u * 3.6, wd = o.long ? 1.15 : 0.9;
  b += `<g class="arm" transform="rotate(${a} ${f1(-u * 0.5)} ${f1(-u * 6.3)})"><path d="M${-u * 0.5} ${-u * 6.3} L${-u * 0.9} ${-u * 3.9}" stroke="${o.coat}" stroke-width="${u * 0.45}" stroke-linecap="round"/></g>`;
  b += `<path d="M${-u * 0.95} ${-u * 6.5} Q0 ${-u * 6.9} ${u * 0.95} ${-u * 6.5} L${u * wd} ${end} L${-u * wd} ${end}Z" fill="${o.coat}"/><path d="M${u * 0.8} ${-u * 6.4} L${u * 0.95} ${end}" stroke="#fff" stroke-width="${u * 0.16}" opacity=".18"/>`;
  b += `<rect x="${-u * 0.22}" y="${-u * 7.1}" width="${u * 0.44}" height="${u * 0.5}" fill="${o.skin}"/><ellipse cx="0" cy="${-u * 7.5}" rx="${u * 0.5}" ry="${u * 0.6}" fill="${o.skin}"/>`;
  b += o.longHair
    ? `<path d="M${-u * 0.56} ${-u * 7.5} Q${-u * 0.6} ${-u * 8.25} 0 ${-u * 8.2} Q${u * 0.6} ${-u * 8.25} ${u * 0.56} ${-u * 7.5} L${u * 0.6} ${-u * 6.5} L${-u * 0.6} ${-u * 6.5}Z" fill="${o.hair}"/>`
    : `<path d="M${-u * 0.52} ${-u * 7.5} Q${-u * 0.5} ${-u * 8.2} 0 ${-u * 8.15} Q${u * 0.5} ${-u * 8.2} ${u * 0.52} ${-u * 7.5} Q0 ${-u * 7.85} ${-u * 0.52} ${-u * 7.5}Z" fill="${o.hair}"/>`;
  const hood = (c: string) => `<path d="M${-u * 0.62} ${-u * 7.3} Q${-u * 0.62} ${-u * 8.3} 0 ${-u * 8.28} Q${u * 0.62} ${-u * 8.3} ${u * 0.62} ${-u * 7.3} L${u * 0.8} ${-u * 6.3} L${-u * 0.8} ${-u * 6.3}Z" fill="${c}"/><ellipse cx="${u * 0.1}" cy="${-u * 7.45}" rx="${u * 0.36}" ry="${u * 0.46}" fill="${o.skin}"/>`;
  if (o.hijab) b += hood(o.hijab);
  if (o.dupatta) b += `<path d="M${-u * 0.9} ${-u * 6.5} Q0 ${-u * 5.6} ${u * 0.95} ${-u * 6.5} L${-u * 1.05} ${-u * 3.2} L${-u * 0.7} ${-u * 3.1} L${-u * 0.6} ${-u * 5.9} Q0 ${-u * 5.2} ${-u * 0.9} ${-u * 6.1}Z" fill="${o.dupatta}" opacity=".92"/>` + (o.dupHead ? hood(o.dupatta) : "");
  b += `<g class="arm2" transform="rotate(${o.umbrellaArm ? 0 : -a} ${f1(u * 0.5)} ${f1(-u * 6.3)})"><path d="M${u * 0.5} ${-u * 6.3} L${u * 1.1} ${-u * 3.9}" stroke="${o.coat}" stroke-width="${u * 0.45}" stroke-linecap="round"/>`;
  if (o.bag) b += `<rect x="${u * 0.6}" y="${-u * 3.9}" width="${u}" height="${u * 1.1}" rx="2" fill="${o.bag}"/>`;
  if (o.bouquet) { b += `<path d="M${u * 1.1} ${-u * 3.6} L${u * 1.3} ${-u * 5.2}" stroke="#c9a27a" stroke-width="${u * 0.6}"/>`; for (let k = 0; k < 9; k++) b += `<circle cx="${(u * (1.0 + ((k * 37) % 11) / 10)).toFixed(1)}" cy="${(-u * (5.2 + ((k * 53) % 9) / 10)).toFixed(1)}" r="${u * 0.28}" fill="${["#f0a9bb", "#ffffff", "#c8324a"][k % 3]}"/>`; }
  b += `</g>`;
  // an umbrella, only in the rain
  b += `<g class="umb"><path d="M${u * 0.2} ${-u * 6.2} L${u * 0.2} ${-u * 10.4}" stroke="#222" stroke-width="1.5"/><path d="M${-u * 2.2} ${-u * 9.6} Q${u * 0.2} ${-u * 12.6} ${u * 2.6} ${-u * 9.6} Q${u * 1.8} ${-u * 10.2} ${u * 1.2} ${-u * 9.6} Q${u * 0.6} ${-u * 10.2} ${u * 0.2} ${-u * 9.6} Q${-u * 0.4} ${-u * 10.2} ${-u} ${-u * 9.6} Q${-u * 1.6} ${-u * 10.2} ${-u * 2.2} ${-u * 9.6}Z" fill="${o.umbrella}"/></g>`;
  return { svg: b, vb: [-u * 2.8, -u * 12.8, u * 5.8, u * 13.2] };
}

const Svg = ({ p, className, style }: { p: Pic; className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} viewBox={p.vb.map((n) => n.toFixed(1)).join(" ")} preserveAspectRatio="none" aria-hidden dangerouslySetInnerHTML={{ __html: p.svg }} />
);

/** Something that crosses the whole box along a line: its pictures sit at the left of a full-width strip, and the strip slides. */
function Mover({ parts, base, dir, dur, delay, kind }: { parts: { p: Pic; cls?: string; frames?: number }[]; base: number; dir: 1 | -1; dur: number; delay: number; kind: "drive" | "walk" }) {
  // street units → scene units; the strip is as tall as the tallest part
  const top = Math.min(...parts.map(({ p }) => p.vb[1])) * K, bottom = Math.max(...parts.map(({ p }) => p.vb[1] + p.vb[3])) * K, laneH = bottom - top;
  const wide = (p: Pic, n = 1) => (p.vb[2] / n) * K; // a sprite is n poses wide; one pose shows
  const sceneBase = toScene(0, base).y;
  return (
    <div className={`${s.strip} ${kind === "walk" ? s.walker : ""}`} data-dir={dir} style={{ top: pct(sceneBase + top - B.y, B.h), height: pct(laneH, B.h), animationDuration: `${dur}s`, animationDelay: `${-delay}s` }}>
      <div className={s.flip} style={{ width: pct(900, B.w) }}>
        {parts.map(({ p, cls, frames }, i) => {
          const box = { left: pct(300 + p.vb[0] * K, 900), top: pct(p.vb[1] * K - top, laneH), width: pct(wide(p, frames), 900), height: pct(p.vb[3] * K, laneH) };
          return frames
            ? <div key={i} className={`${cls} ${s.sprite}`} style={box}><Svg p={p} className={s.frames} /></div>
            : <Svg key={i} p={p} className={cls} style={box} />;
        })}
      </div>
    </div>
  );
}

const FAR = 792, NEAR = 826; // the two lanes' kerb lines, in street units: traffic keeps left, so the far lane runs left to right
const V = {
  rickshaw: rickshaw(116, "vr1"), bikeRide: bike(104, "vb1"), corolla: sedan(190, "#e9ebed", "vc1"), van: van(158, "vv1"),
  mehran: sedanSmall(168, "#eceae4", "vm1"), black: sedan(192, "#1d1f24", "vc2", "#4a4e56", "#0c0d10"), rick2: rickshaw(112, "vr2", "#1c6a8a"),
};
const WALKERS: Record<string, [number, Walker]> = {
  a: [104, { coat: "#8a2a3a", legs: "#f3d9c0", skin: "#e8c3a0", hair: "#1a1010", longHair: true, long: true, shalwar: true, dupatta: "#f3b6c4", dupHead: true, bag: "#e9d9b4", umbrella: "#24392d" }],
  b: [108, { coat: "#f2f0ea", legs: "#f2f0ea", skin: "#a8774f", hair: "#111", long: true, shalwar: true, umbrella: "#1a1a1a" }],
  c: [100, { coat: "#f4eadb", legs: "#f4eadb", skin: "#f0d2b6", hair: "#3a2414", longHair: true, long: true, shalwar: true, dupatta: "#c8a86a", bouquet: true, umbrella: "#c98482" }],
  d: [106, { coat: "#4a6a8a", legs: "#22262e", skin: "#c99a72", hair: "#2a1a10", umbrella: "#3a3a3a" }],
};
/** Four poses side by side in one picture (a sprite): the page shows one at a time by sliding the strip along, a step at a time.
 *  The body rises a little on the passing poses, so the walk bobs. */
const POSES = [1, 0.3, -1, -0.3];
function sprite(h: number, o: Walker): Pic {
  const one = POSES.map((q) => walker(h, o, q)), [x, y, w, hh] = one[0].vb;
  const svg = one.map((p, i) => `<g transform="translate(${f1(i * w)} ${Math.abs(POSES[i]) < 0.5 ? f1(-h * 0.018) : 0})">${p.svg}</g>`).join("");
  return { svg, vb: [x, y, w * 4, hh] };
}
const WALK = Object.fromEntries(Object.entries(WALKERS).map(([k, [h, o]]) => [k, [{ p: sprite(h, o), cls: `${s.part} ${s.body}`, frames: 4 }]]));
const bodyBeam = (v: { body: Pic; beam: Pic }) => [{ p: v.body, cls: `${s.part} ${s.body}` }, { p: v.beam, cls: `${s.part} ${s.beam}` }];

function Bird({ x, y, d }: { x: number; y: number; d: number }) {
  return <i className={s.bird} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-d}s` }} />;
}

const at = (sx: number, sy: number) => { const p = toScene(sx, sy); return { left: pct(p.x - B.x, B.w), top: pct(p.y - B.y, B.h) }; };

/** Loaded on its own once the page has settled (see ShopFront), then fades in; onMount lets the street place it. */
function GulbergLife({ crowns, onMount }: { crowns: string[]; onMount?: () => void }) {
  useEffect(() => { onMount?.(); }, [onMount]);
  const crownSize = { width: pct(260 * K, B.w), height: pct(220 * K, B.h) };
  return (
    <div data-p="life" className={s.life} aria-hidden>
      {/* pigeons crossing now and then, and a kite over the rooftops (daytime) */}
      <div className={s.flock} style={{ top: pct(10 - B.y, B.h) }}>
        {[[0, 0, 0], [5, 3, 0.2], [9, -2, 0.4], [13, 4, 0.1], [17, 1, 0.3]].map(([x, y, d], i) => <Bird key={i} x={x} y={y} d={d} />)}
      </div>
      <div className={s.kite} style={{ left: pct(250 - B.x, B.w), top: pct(-40 - B.y, B.h), width: pct(70, B.w), height: pct(140, B.h) }}>
        <svg viewBox="0 0 70 140" aria-hidden><path d="M35 0 L66 34 L35 76 L4 34Z" fill="#e6007e"/><path d="M35 0 L35 76 M4 34 H66" stroke="#fff" strokeWidth="1.4" opacity=".7"/><path d="M35 0 L66 34 L35 34Z" fill="#ffd21f"/><path d="M35 76 q-8 14 0 24 q8 10 0 22" stroke="#e6007e" strokeWidth="2" fill="none"/><path d="M35 76 L35 140" stroke="#fff" strokeWidth=".6" opacity=".5"/></svg>
      </div>
      {/* the Pakistan flag on the roof next door */}
      <div className={s.flag} style={{ ...at(GULBERG.flag[0], GULBERG.flag[1]), width: pct(70 * K, B.w), height: pct(32 * K, B.h) }}>
        <svg viewBox="0 0 70 32" preserveAspectRatio="none" aria-hidden><path d="M0 0 h18 v32 h-18z" fill="#f4f4f4" /><path d="M18 0 q26 6 52 0 v32 q-26 6 -52 0z" fill="#11633a" /><circle cx="44" cy="17" r="9" fill="#f4f4f4" /><circle cx="47" cy="15" r="8" fill="#11633a" /><path d="M50 10 l1.5 3.5 3.8 .3 -2.9 2.4 .9 3.7 -3.3 -2 -3.3 2 .9 -3.7 -2.9 -2.4 3.8 -.3z" fill="#f4f4f4" /></svg>
      </div>
      {/* tree crowns sway in the breeze */}
      {GULBERG.trees.map((t, i) => { const c = toScene(t - 130, 480 - 112); return <div key={t} className={s.crown} style={{ left: pct(c.x - B.x, B.w), top: pct(c.y - B.y, B.h), ...crownSize, animationDelay: `${-i * 2.3}s` }} dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 260 220">${crowns[i]}</svg>` }} />; })}
      {/* chai steam at the tables outside the chai khana */}
      {[[351, 706], [363, 707], [423, 707]].map(([x, y], i) => <i key={i} className={s.steam} style={{ ...at(x, y), animationDelay: `${-i * 1.1}s` }} />)}
      {/* people walking along the pavement, both ways */}
      <Mover kind="walk" parts={WALK.a} base={748} dir={1} dur={62} delay={8} />
      <Mover kind="walk" parts={WALK.b} base={752} dir={-1} dur={70} delay={30} />
      <Mover kind="walk" parts={WALK.c} base={745} dir={-1} dur={58} delay={2} />
      <Mover kind="walk" parts={WALK.d} base={750} dir={1} dur={66} delay={44} />
      {/* traffic: the far lane runs left to right, the near lane right to left */}
      <Mover kind="drive" parts={bodyBeam(V.rickshaw)} base={FAR} dir={1} dur={24} delay={0} />
      <Mover kind="drive" parts={bodyBeam(V.bikeRide)} base={FAR} dir={1} dur={24} delay={6} />
      <Mover kind="drive" parts={bodyBeam(V.corolla)} base={FAR} dir={1} dur={24} delay={12} />
      <Mover kind="drive" parts={bodyBeam(V.van)} base={FAR} dir={1} dur={24} delay={18.5} />
      <Mover kind="drive" parts={bodyBeam(V.black)} base={NEAR} dir={-1} dur={19} delay={2} />
      <Mover kind="drive" parts={bodyBeam(V.mehran)} base={NEAR} dir={-1} dur={19} delay={8.5} />
      <Mover kind="drive" parts={bodyBeam(V.rick2)} base={NEAR} dir={-1} dur={19} delay={14} />
      {/* rain rings on the road */}
      {Array.from({ length: 10 }, (_, i) => <i key={i} className={s.ripple} style={{ ...at(80 + ((i * 157) % 1500), 776 + ((i * 41) % 110)), animationDelay: `${-(i * 0.37) % 1.6}s` }} />)}
    </div>
  );
}

export default memo(GulbergLife);
