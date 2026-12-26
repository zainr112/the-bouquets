/** New Year dressing for the shop front, drawn in the same coordinates as the street scene (see shopfront-art.ts):
 *  strings of fairy lights along the cornice, the awning and the houses next door, and a bunting that spells the year.
 *  The bulbs come in three sets, each its own <svg>, so the twinkle only fades whole layers (cheap on phones). */

const BULB_COLOURS = ["#ffd36b", "#ff7aa8", "#7fb2ff", "#8fe3a1", "#fff1c4"];
const r1 = (n: number) => Math.round(n * 10) / 10;

type Pt = [number, number];

/** A string of lights from x0 to x1 at height y, sagging `sag` units between `spans` hooks. */
function swag(x0: number, x1: number, y: number, spans: number, sag: number, gap = 24) {
  let wire = `M${x0} ${y}`;
  const pts: Pt[] = [];
  const w = (x1 - x0) / spans;
  for (let s = 0; s < spans; s++) {
    const a = x0 + s * w, b = a + w;
    wire += ` Q${r1(a + w / 2)} ${r1(y + sag * 2)} ${r1(b)} ${y}`;
    const n = Math.max(2, Math.round(w / gap));
    for (let k = 1; k < n; k++) {
      const t = k / n;
      // a quadratic from (a,y) through control (mid, y+2sag) to (b,y): the low point is y+sag
      pts.push([r1(a + w * t), r1(y + 4 * sag * t * (1 - t))]);
    }
  }
  return { wire, pts };
}

function bulb([x, y]: Pt, colour: string) {
  return `<circle cx="${x}" cy="${y + 5}" r="11" fill="${colour}" fill-opacity=".22"/><rect x="${x - 1.6}" y="${y - 1}" width="3.2" height="3.4" fill="#2a2a26"/><circle cx="${x}" cy="${y + 5}" r="4.2" fill="${colour}"/><circle cx="${x - 1.3}" cy="${y + 3.6}" r="1.3" fill="#fff" fill-opacity=".8"/>`;
}

/** Triangle flags hung between (x0,y) and (x1,y), one letter each; spaces leave a gap. */
function bunting(text: string, x0: number, x1: number, y: number, sag: number) {
  const chars = [...text];
  const step = (x1 - x0) / (chars.length + 1);
  const cols = ["#1d2b55", "#c9973a", "#8a2a3b"];
  let out = `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" stroke="#3a3020" stroke-width="1.6" fill="none"/>`;
  chars.forEach((ch, i) => {
    if (ch === " ") return;
    const t = (i + 1) / (chars.length + 1);
    const x = x0 + (x1 - x0) * t, yy = y + 4 * sag * t * (1 - t);
    const fw = Math.min(30, step * 0.9), fh = fw * 1.3;
    const c = cols[i % cols.length];
    out += `<path d="M${r1(x - fw / 2)} ${r1(yy)} H${r1(x + fw / 2)} L${r1(x)} ${r1(yy + fh)} Z" fill="${c}" stroke="#00000033" stroke-width=".8"/>`;
    out += `<text x="${r1(x)}" y="${r1(yy + fh * 0.48)}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${r1(fw * 0.55)}" fill="${c === "#c9973a" ? "#1d2b55" : "#f6e7b8"}">${ch}</text>`;
  });
  return out;
}

export function newYearArt(year: number) {
  const strings = [
    swag(458, 1142, 14, 4, 13), // along the cornice
    swag(482, 1118, 420, 3, 9, 22), // along the top of the awning
    swag(-400, 470, 96, 4, 16, 26), // across the brick house next door
    swag(1142, 1900, 96, 4, 16, 26), // and the house on the other side
  ];
  const wires = strings.map((s) => `<path d="${s.wire}" stroke="#1b1b19" stroke-width="1.3" fill="none"/>`).join("");
  const sets = ["", "", ""];
  let n = 0;
  for (const s of strings) for (const p of s.pts) { sets[n % 3] += bulb(p, BULB_COLOURS[n % BULB_COLOURS.length]); n++; }
  return {
    // wires and the bunting stay still; each set of bulbs twinkles on its own
    base: wires + bunting(`HAPPY NEW YEAR ${year}`, 486, 1114, 44, 22),
    bulbs: sets,
  };
}

/** Where the fireworks burst, as a share of the view, with their colour and when they go off (seconds into a 4.8s loop). */
export const FIREWORKS: { x: number; y: number; c: string; d: number; r: number }[] = [
  { x: 20, y: 14, c: "#ffd36b", d: 0, r: 17 },
  { x: 76, y: 10, c: "#ff7aa8", d: 1.2, r: 15 },
  { x: 50, y: 7, c: "#7fb2ff", d: 2.4, r: 19 },
  { x: 86, y: 26, c: "#8fe3a1", d: 3.0, r: 13 },
  { x: 12, y: 30, c: "#fff1c4", d: 3.8, r: 14 },
];
