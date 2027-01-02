/* Everything that moves on the Gulberg street: traffic both ways, people walking, pigeons, a kite, the flag, the trees,
   chai steam and rain ripples. Each thing is a small picture of its own that slides or sways as a whole (transform
   and opacity only), so the browser moves finished pictures around instead of redrawing the street. The parent
   places this layer over the street box; everything inside is positioned in percentages of that box. */
import { forwardRef, memo } from "react";
import { GULBERG, toScene } from "./gulberg-art";
import s from "./GulbergLife.module.css";

const B = GULBERG.box;
const K = 1.5625; // street units to scene units
const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

/* ---------- the pictures, in street units, each with its feet (or wheels) on y = 0 ---------- */
type Pic = { svg: string; vb: [number, number, number, number] };

function car(w: number, body: string, taxi = false): { body: Pic; beam: Pic } {
  const h = w * 0.32, x = 0, base = 0;
  let b = `<ellipse cx="0" cy="1" rx="${w * 0.55}" ry="${w * 0.045}" fill="#000" opacity=".45"/>`;
  b += `<path d="M${x - w / 2} ${base - h * 0.28} Q${x - w / 2} ${base - h * 0.62} ${x - w * 0.36} ${base - h * 0.64} L${x - w * 0.22} ${base - h} Q${x} ${base - h * 1.08} ${x + w * 0.2} ${base - h} L${x + w * 0.34} ${base - h * 0.64} Q${x + w / 2} ${base - h * 0.6} ${x + w / 2} ${base - h * 0.3} L${x + w / 2} ${base - h * 0.12} L${x - w / 2} ${base - h * 0.12}Z" fill="${body}"/>`;
  b += `<path d="M${x - w * 0.32} ${base - h * 0.64} L${x - w * 0.2} ${base - h * 0.94} Q${x} ${base - h} ${x + w * 0.18} ${base - h * 0.94} L${x + w * 0.3} ${base - h * 0.64}Z" fill="#1c2430"/><path d="M${x - w * 0.32} ${base - h * 0.64} L${x - w * 0.2} ${base - h * 0.94} L${x - w * 0.05} ${base - h * 0.64}Z" fill="#fff" opacity=".14"/><rect x="-1.5" y="${base - h * 0.96}" width="3" height="${h * 0.34}" fill="${body}"/>`;
  b += `<path d="M${x - w / 2 + 4} ${base - h * 0.5} L${x + w / 2 - 4} ${base - h * 0.5}" stroke="#fff" stroke-width="1.5" opacity=".28"/><path d="M${x - w / 2 + 6} ${base - h * 0.22} H${x + w / 2 - 6}" stroke="#000" stroke-width="2" opacity=".25"/>`;
  if (taxi) b += `<rect x="${-w * 0.07}" y="${base - h * 1.15}" width="${w * 0.14}" height="${h * 0.12}" rx="2" fill="#fffbe0"/>`;
  for (const wx of [-w * 0.3, w * 0.3]) b += `<circle cx="${wx}" cy="${base - h * 0.12}" r="${h * 0.3}" fill="#111"/><circle cx="${wx}" cy="${base - h * 0.12}" r="${h * 0.16}" fill="#9a9a9a"/><circle cx="${wx}" cy="${base - h * 0.12}" r="${h * 0.06}" fill="#333"/>`;
  b += `<ellipse cx="${w / 2 - 2}" cy="${base - h * 0.38}" rx="5" ry="3.5" fill="#fff8e0"/><rect x="${-w / 2}" y="${base - h * 0.46}" width="4" height="7" fill="#c01818"/>`;
  const beam = `<defs><radialGradient id="bg"><stop offset="0" stop-color="#fff3cf" stop-opacity=".75"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient><radialGradient id="bh" cx="0" cy=".5" r="1"><stop offset="0" stop-color="#fff6dc" stop-opacity=".55"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient><radialGradient id="bt"><stop offset="0" stop-color="#ff2a2a" stop-opacity=".8"/><stop offset="1" stop-color="#ff2a2a" stop-opacity="0"/></radialGradient></defs>` +
    `<path d="M${w / 2} ${-h * 0.4} L${w * 1.35} ${-h * 0.9} L${w * 1.35} ${h * 0.25}Z" fill="url(#bh)"/><circle cx="${w / 2}" cy="${-h * 0.38}" r="16" fill="url(#bg)"/><circle cx="${w / 2}" cy="${-h * 0.38}" r="4" fill="#fffdf2"/><circle cx="${-w / 2}" cy="${-h * 0.42}" r="16" fill="url(#bt)"/>`;
  return { body: { svg: b, vb: [-w / 2 - 4, -h * 1.2, w + 8, h * 1.2 + 6] }, beam: { svg: beam, vb: [-w / 2 - 20, -h * 1.2, w * 1.9, h * 1.5] } };
}

function rickshaw(w: number): { body: Pic; beam: Pic } {
  const h = w * 0.62;
  let b = `<ellipse cx="0" cy="1" rx="${w * 0.55}" ry="${w * 0.045}" fill="#000" opacity=".45"/>`;
  b += `<path d="M${-w * 0.45} ${-h * 0.2} L${-w * 0.45} ${-h * 0.62} Q${-w * 0.45} ${-h} ${-w * 0.1} ${-h} L${w * 0.2} ${-h} Q${w * 0.3} ${-h} ${w * 0.34} ${-h * 0.8} L${w * 0.48} ${-h * 0.3} L${w * 0.48} ${-h * 0.16}Z" fill="#1c1c1c"/>`;
  b += `<path d="M${-w * 0.44} ${-h * 0.52} L${w * 0.3} ${-h * 0.52} L${w * 0.46} ${-h * 0.2} L${-w * 0.44} ${-h * 0.2}Z" fill="#1f7a4a"/><path d="M${-w * 0.44} ${-h * 0.44} H${w * 0.34}" stroke="#e8c468" stroke-width="2.5"/><path d="M${-w * 0.44} ${-h * 0.3} H${w * 0.42}" stroke="#d63a3a" stroke-width="2"/>`;
  for (let k = 0; k < 9; k++) b += `<path d="M${-w * 0.42 + k * w * 0.07} ${-h * 0.98} v7" stroke="${["#e8c468", "#d63a3a", "#2f9bd6"][k % 3]}" stroke-width="2.5"/>`;
  b += `<path d="M${-w * 0.36} ${-h * 0.92} h${w * 0.38} v${h * 0.36} h${-w * 0.38}z" fill="#3a3024" opacity=".85"/><circle cx="${-w * 0.24}" cy="${-h * 0.74}" r="${h * 0.08}" fill="#b07a56"/><circle cx="${-w * 0.1}" cy="${-h * 0.75}" r="${h * 0.08}" fill="#5a3a2a"/>`;
  b += `<path d="M${w * 0.08} ${-h * 0.92} L${w * 0.3} ${-h * 0.92} L${w * 0.4} ${-h * 0.56} L${w * 0.08} ${-h * 0.56}Z" fill="#2a3440"/><circle cx="${w * 0.2}" cy="${-h * 0.76}" r="${h * 0.09}" fill="#c99a72"/>`;
  for (const wx of [-w * 0.3, w * 0.38]) b += `<circle cx="${wx}" cy="${-h * 0.12}" r="${h * 0.14}" fill="#111"/><circle cx="${wx}" cy="${-h * 0.12}" r="${h * 0.06}" fill="#bbb"/>`;
  const beam = `<defs><radialGradient id="rg"><stop offset="0" stop-color="#fff3cf" stop-opacity=".75"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient><radialGradient id="rh" cx="0" cy=".5" r="1"><stop offset="0" stop-color="#fff6dc" stop-opacity=".5"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient><radialGradient id="rt"><stop offset="0" stop-color="#ff2a2a" stop-opacity=".8"/><stop offset="1" stop-color="#ff2a2a" stop-opacity="0"/></radialGradient></defs>` +
    `<path d="M${w * 0.48} ${-h * 0.36} L${w * 1.3} ${-h * 0.8} L${w * 1.3} ${h * 0.1}Z" fill="url(#rh)"/><circle cx="${w * 0.48}" cy="${-h * 0.34}" r="16" fill="url(#rg)"/><circle cx="${w * 0.48}" cy="${-h * 0.34}" r="4" fill="#fffdf2"/><circle cx="${-w * 0.45}" cy="${-h * 0.28}" r="12" fill="url(#rt)"/>`;
  return { body: { svg: b, vb: [-w * 0.5 - 4, -h * 1.08, w + 8, h * 1.08 + 6] }, beam: { svg: beam, vb: [-w * 0.5 - 14, -h * 1.08, w * 1.85, h * 1.3] } };
}

function bike(w: number): { body: Pic; beam: Pic } {
  const r = w * 0.16, u = w * 0.085;
  let b = `<ellipse cx="0" cy="1" rx="${w * 0.55}" ry="${w * 0.04}" fill="#000" opacity=".4"/>`;
  for (const wx of [-w * 0.34, w * 0.34]) b += `<circle cx="${wx}" cy="${-r}" r="${r}" fill="none" stroke="#111" stroke-width="${r * 0.35}"/><circle cx="${wx}" cy="${-r}" r="${r * 0.3}" fill="#888"/>`;
  b += `<path d="M${-w * 0.34} ${-r} L${-w * 0.05} ${-r * 2.1} L${w * 0.22} ${-r * 2.1} L${w * 0.34} ${-r}" stroke="#333" stroke-width="5" fill="none"/>`;
  b += `<path d="M${-w * 0.05} ${-r * 2.6} q${w * 0.15} ${-r * 0.5} ${w * 0.28} 0 l${-w * 0.04} ${r * 0.5} h${-w * 0.2}z" fill="#c8242e"/><rect x="${-w * 0.32}" y="${-r * 2.5}" width="${w * 0.3}" height="${r * 0.35}" rx="3" fill="#1a1a1a"/>`;
  b += `<path d="M${w * 0.25} ${-r * 2.6} L${w * 0.34} ${-r}" stroke="#555" stroke-width="4"/>`;
  const y0 = -r * 2.6, y1 = -r * 2.55;
  // rider in a white kurta and a helmet; his wife behind, side-saddle, in a pink dupatta
  b += `<path d="M${-w * 0.02} ${y0} l${u * 1.6} ${u * 1.8} l${u * 0.4} ${u * 2}" stroke="#2a3440" stroke-width="${u * 0.7}" fill="none" stroke-linecap="round"/><path d="M${-w * 0.08} ${y0} L${-w * 0.02} ${y0 - u * 3.4} L${w * 0.1} ${y0 - u * 3.2} L${w * 0.08} ${y0}Z" fill="#f2f0ea"/><path d="M${w * 0.06} ${y0 - u * 2.8} L${w * 0.25} ${y0 - u * 0.3}" stroke="#f2f0ea" stroke-width="${u * 0.5}" stroke-linecap="round"/><circle cx="${w * 0.03}" cy="${y0 - u * 4.1}" r="${u * 0.75}" fill="#222"/>`;
  b += `<path d="M${-w * 0.22} ${y1} L${-w * 0.26} ${y1 - u * 3.2} L${-w * 0.1} ${y1 - u * 3.3} L${-w * 0.1} ${y1}Z" fill="#b8325a"/><path d="M${-w * 0.2} ${y1} l${-u * 0.2} ${u * 2.4} M${-w * 0.14} ${y1} l${-u * 0.1} ${u * 2.4}" stroke="#f3c6cf" stroke-width="${u * 0.45}" stroke-linecap="round"/><circle cx="${-w * 0.18}" cy="${y1 - u * 3.9}" r="${u * 0.6}" fill="#c99a72"/><path d="M${-w * 0.26} ${y1 - u * 3.8} q${u} ${-u * 1.5} ${u * 1.8} 0 l${u * 0.3} ${u * 2.6} q${-u} ${u * 0.3} ${-u * 2.2} ${-u * 0.4}z" fill="#f3c6cf" opacity=".95"/>`;
  const beam = `<defs><radialGradient id="kg"><stop offset="0" stop-color="#fff3cf" stop-opacity=".75"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient><radialGradient id="kh" cx="0" cy=".5" r="1"><stop offset="0" stop-color="#fff6dc" stop-opacity=".5"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient><radialGradient id="kt"><stop offset="0" stop-color="#ff2a2a" stop-opacity=".8"/><stop offset="1" stop-color="#ff2a2a" stop-opacity="0"/></radialGradient></defs>` +
    `<path d="M${w * 0.3} ${-r * 2.7} L${w * 1.2} ${-r * 3.6} L${w * 1.2} ${-r * 0.2}Z" fill="url(#kh)"/><circle cx="${w * 0.3}" cy="${-r * 2.7}" r="16" fill="url(#kg)"/><circle cx="${w * 0.3}" cy="${-r * 2.7}" r="4" fill="#fffdf2"/><circle cx="${-w * 0.38}" cy="${-r * 2.2}" r="10" fill="url(#kt)"/>`;
  return { body: { svg: b, vb: [-w * 0.55, -w * 0.62, w * 1.1, w * 0.62 + 5] }, beam: { svg: beam, vb: [-w * 0.55, -w * 0.62, w * 1.8, w * 0.7] } };
}

type Walker = { coat: string; legs: string; skin: string; hair: string; longHair?: boolean; long?: boolean; shalwar?: boolean; dupatta?: string; dupHead?: boolean; hijab?: string; bag?: string; bouquet?: boolean; umbrella: string };
function walker(h: number, o: Walker): Pic {
  const u = h / 8, st = u * 0.9;
  const leg = (cls: string, op = 1) => `<g class="${cls}"><path d="M0 ${-u * 3.9} L0 ${-u * 0.15}" stroke="${o.legs}" stroke-width="${u * 0.62}" stroke-linecap="round" opacity="${op}"/><ellipse cx="${u * 0.2}" cy="${-u * 0.1}" rx="${u * 0.45}" ry="${u * 0.2}" fill="#151515"/></g>`;
  let b = `<ellipse cx="0" cy="0" rx="${u * 1.4}" ry="${u * 0.28}" fill="#000" opacity=".3"/>`;
  b += `<g transform="translate(${-u * 0.3} 0)">${leg("legB", 0.85)}</g><g transform="translate(${u * 0.3} 0)">${leg("legA")}</g>`;
  if (o.shalwar) b += `<path d="M${-u * 0.9} ${-u * 2.1} L${-st * 0.7} ${-u * 0.6} L${st * 0.7} ${-u * 0.6} L${u * 0.9} ${-u * 2.1}Z" fill="${o.legs}" opacity=".85"/>`;
  const end = o.long ? -u * 2 : -u * 3.6, wd = o.long ? 1.15 : 0.9;
  b += `<g class="arm"><path d="M${-u * 0.5} ${-u * 6.3} L${-u * 0.9} ${-u * 3.9}" stroke="${o.coat}" stroke-width="${u * 0.45}" stroke-linecap="round"/></g>`;
  b += `<path d="M${-u * 0.95} ${-u * 6.5} Q0 ${-u * 6.9} ${u * 0.95} ${-u * 6.5} L${u * wd} ${end} L${-u * wd} ${end}Z" fill="${o.coat}"/><path d="M${u * 0.8} ${-u * 6.4} L${u * 0.95} ${end}" stroke="#fff" stroke-width="${u * 0.16}" opacity=".18"/>`;
  b += `<rect x="${-u * 0.22}" y="${-u * 7.1}" width="${u * 0.44}" height="${u * 0.5}" fill="${o.skin}"/><ellipse cx="0" cy="${-u * 7.5}" rx="${u * 0.5}" ry="${u * 0.6}" fill="${o.skin}"/>`;
  b += o.longHair
    ? `<path d="M${-u * 0.56} ${-u * 7.5} Q${-u * 0.6} ${-u * 8.25} 0 ${-u * 8.2} Q${u * 0.6} ${-u * 8.25} ${u * 0.56} ${-u * 7.5} L${u * 0.6} ${-u * 6.5} L${-u * 0.6} ${-u * 6.5}Z" fill="${o.hair}"/>`
    : `<path d="M${-u * 0.52} ${-u * 7.5} Q${-u * 0.5} ${-u * 8.2} 0 ${-u * 8.15} Q${u * 0.5} ${-u * 8.2} ${u * 0.52} ${-u * 7.5} Q0 ${-u * 7.85} ${-u * 0.52} ${-u * 7.5}Z" fill="${o.hair}"/>`;
  const hood = (c: string) => `<path d="M${-u * 0.62} ${-u * 7.3} Q${-u * 0.62} ${-u * 8.3} 0 ${-u * 8.28} Q${u * 0.62} ${-u * 8.3} ${u * 0.62} ${-u * 7.3} L${u * 0.8} ${-u * 6.3} L${-u * 0.8} ${-u * 6.3}Z" fill="${c}"/><ellipse cx="${u * 0.1}" cy="${-u * 7.45}" rx="${u * 0.36}" ry="${u * 0.46}" fill="${o.skin}"/>`;
  if (o.hijab) b += hood(o.hijab);
  if (o.dupatta) b += `<path d="M${-u * 0.9} ${-u * 6.5} Q0 ${-u * 5.6} ${u * 0.95} ${-u * 6.5} L${-u * 1.05} ${-u * 3.2} L${-u * 0.7} ${-u * 3.1} L${-u * 0.6} ${-u * 5.9} Q0 ${-u * 5.2} ${-u * 0.9} ${-u * 6.1}Z" fill="${o.dupatta}" opacity=".92"/>` + (o.dupHead ? hood(o.dupatta) : "");
  b += `<g class="arm2"><path d="M${u * 0.5} ${-u * 6.3} L${u * 1.1} ${-u * 3.9}" stroke="${o.coat}" stroke-width="${u * 0.45}" stroke-linecap="round"/>`;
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
function Mover({ parts, base, dir, dur, delay, kind }: { parts: { p: Pic; cls?: string }[]; base: number; dir: 1 | -1; dur: number; delay: number; kind: "drive" | "walk" }) {
  // street units → scene units; the strip is as tall as the tallest part
  const top = Math.min(...parts.map(({ p }) => p.vb[1])) * K, bottom = Math.max(...parts.map(({ p }) => p.vb[1] + p.vb[3])) * K, laneH = bottom - top;
  const sceneBase = toScene(0, base).y;
  return (
    <div className={`${s.strip} ${kind === "walk" ? s.walker : ""}`} data-dir={dir} style={{ top: pct(sceneBase + top - B.y, B.h), height: pct(laneH, B.h), animationDuration: `${dur}s`, animationDelay: `${-delay}s` }}>
      <div className={s.flip} style={{ width: pct(900, B.w) }}>
        {parts.map(({ p, cls }, i) => (
          <Svg key={i} p={p} className={cls} style={{ left: pct(300 + p.vb[0] * K, 900), top: pct(p.vb[1] * K - top, laneH), width: pct(p.vb[2] * K, 900), height: pct(p.vb[3] * K, laneH) }} />
        ))}
      </div>
    </div>
  );
}

const FAR = 792, NEAR = 826; // the two lanes' kerb lines, in street units: traffic keeps left, so the far lane runs left to right
const V = {
  rickshaw: rickshaw(112), bikeRide: bike(104), white: car(184, "#ececec"), black: car(190, "#1e1f24"), taxi: car(176, "#f2c230", true), rick2: rickshaw(108),
};
const WALK = {
  a: walker(104, { coat: "#8a2a3a", legs: "#f3d9c0", skin: "#e8c3a0", hair: "#1a1010", longHair: true, long: true, shalwar: true, dupatta: "#f3b6c4", dupHead: true, bag: "#e9d9b4", umbrella: "#24392d" }),
  b: walker(108, { coat: "#f2f0ea", legs: "#f2f0ea", skin: "#a8774f", hair: "#111", long: true, shalwar: true, umbrella: "#1a1a1a" }),
  c: walker(100, { coat: "#f4eadb", legs: "#f4eadb", skin: "#f0d2b6", hair: "#3a2414", longHair: true, long: true, shalwar: true, dupatta: "#c8a86a", bouquet: true, umbrella: "#c98482" }),
  d: walker(106, { coat: "#4a6a8a", legs: "#22262e", skin: "#c99a72", hair: "#2a1a10", umbrella: "#3a3a3a" }),
};
const bodyBeam = (v: { body: Pic; beam: Pic }) => [{ p: v.body, cls: `${s.part} ${s.body}` }, { p: v.beam, cls: `${s.part} ${s.beam}` }];

function Bird({ x, y, d }: { x: number; y: number; d: number }) {
  return <i className={s.bird} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-d}s` }} />;
}

const at = (sx: number, sy: number) => { const p = toScene(sx, sy); return { left: pct(p.x - B.x, B.w), top: pct(p.y - B.y, B.h) }; };

function GulbergLife({ crowns }: { crowns: string[] }, ref: React.Ref<HTMLDivElement>) {
  const crownSize = { width: pct(260 * K, B.w), height: pct(220 * K, B.h) };
  return (
    <div ref={ref} className={s.life} aria-hidden>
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
      <Mover kind="walk" parts={[{ p: WALK.a, cls: `${s.part} ${s.body}` }]} base={748} dir={1} dur={62} delay={8} />
      <Mover kind="walk" parts={[{ p: WALK.b, cls: `${s.part} ${s.body}` }]} base={752} dir={-1} dur={70} delay={30} />
      <Mover kind="walk" parts={[{ p: WALK.c, cls: `${s.part} ${s.body}` }]} base={745} dir={-1} dur={58} delay={2} />
      <Mover kind="walk" parts={[{ p: WALK.d, cls: `${s.part} ${s.body}` }]} base={750} dir={1} dur={66} delay={44} />
      {/* traffic: the far lane runs left to right, the near lane right to left */}
      <Mover kind="drive" parts={bodyBeam(V.rickshaw)} base={FAR} dir={1} dur={21} delay={0} />
      <Mover kind="drive" parts={bodyBeam(V.bikeRide)} base={FAR} dir={1} dur={21} delay={7} />
      <Mover kind="drive" parts={bodyBeam(V.white)} base={FAR} dir={1} dur={21} delay={14} />
      <Mover kind="drive" parts={bodyBeam(V.black)} base={NEAR} dir={-1} dur={17} delay={2} />
      <Mover kind="drive" parts={bodyBeam(V.taxi)} base={NEAR} dir={-1} dur={17} delay={8} />
      <Mover kind="drive" parts={bodyBeam(V.rick2)} base={NEAR} dir={-1} dur={17} delay={13.5} />
      {/* rain rings on the road */}
      {Array.from({ length: 10 }, (_, i) => <i key={i} className={s.ripple} style={{ ...at(80 + ((i * 157) % 1500), 776 + ((i * 41) % 110)), animationDelay: `${-(i * 0.37) % 1.6}s` }} />)}
    </div>
  );
}

export default memo(forwardRef(GulbergLife));
