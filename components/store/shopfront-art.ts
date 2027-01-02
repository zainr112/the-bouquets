/* Drawing of the vintage shop front on the home page. Pure string building, no randomness
   at run time (seeded), so the server and the browser draw exactly the same picture. */
import { sized } from "@/lib/format";

export type Pic = { image: string; type: string };
type Stop = [number, string, number?];

const LIGHT_MARK = "<!--light-->";

/** Cheap, stable hash of a string (FNV-1a), used to name the cached street pictures. */
export function hashOf(str: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}

/** The area every street picture covers, in scene units (the same box the light tints use). */
export const STREET_BOX = { x: -400, y: -500, w: 2400, h: 1500 };

/** Bits of the street that must stay live in the page: product photos in the windows, glows that follow the
 *  time of day, and lettering that uses the site's fonts (a picture file can't load them). */
const LIVE = /<image |<text|class="|var\(--/;

export type StreetPart = { live: string } | { file: string; svg: string };

/** Splits the scene so the unchanging drawing (walls, bricks, cobbles, people...) can be served as a few cached
 *  picture files instead of thousands of shapes in the page; the browser paints a picture far faster.
 *  It cuts only between top-level shapes and groups, and a group holding anything live stays live whole. */
export function splitStreet(scene: string): { defs: string; parts: StreetPart[]; light: string } {
  const defs = scene.slice(0, scene.indexOf("</defs>") + 7);
  const at = scene.indexOf(LIGHT_MARK);
  const drawn = scene.slice(defs.length, at), light = scene.slice(at + LIGHT_MARK.length);
  const items: string[] = [];
  let depth = 0, start = 0;
  for (const m of drawn.matchAll(/<(\/?)[a-zA-Z][^>]*?(\/?)>/g)) {
    if (m[1]) depth--;
    else if (!m[2]) depth++;
    if (depth === 0) {
      items.push(drawn.slice(start, m.index! + m[0].length));
      start = m.index! + m[0].length;
    }
  }
  if (start < drawn.length) items.push(drawn.slice(start));
  const parts: StreetPart[] = [];
  let pending = "";
  const flush = () => {
    if (!pending) return;
    // small stretches are not worth a file of their own
    if (pending.length < 6000) parts.push({ live: pending });
    else parts.push({ file: `/street/${hashOf(defs + pending)}.svg`, svg: pending });
    pending = "";
  };
  for (const it of items) {
    if (LIVE.test(it)) {
      flush();
      parts.push({ live: it });
    } else pending += it;
  }
  flush();
  return { defs, parts, light };
}

/** A street picture file: the shared gradients plus one stretch of drawing, in scene coordinates. */
export function streetFile(defs: string, svg: string) {
  const b = STREET_BOX;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${b.w}" height="${b.h}">${defs}${svg}</svg>`;
}

export function shopArt(P: Pic[]) {
  // The shop windows and shelves show small photos, so use the 400-pixel copy (see the /uploads route).
  const pic = (x: Pic) => sized(x.image, 400).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const by = (...t: string[]) => P.filter((p) => t.includes(p.type));
  const bq = by("BOUQUET", "FLOWERS"),
    ck = by("CAKE", "BOX");
  let seed = 11;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const pick = <T>(a: T[]): T => a[(rnd() * a.length) | 0];
  const LAMPS = [412, 1194], LAMP_TOP = 338, LAMP_BASE = 858;

  /* ---------- gradients ---------- */
  const lg = (id: string, stops: Stop[], x2 = 0, y2 = 1) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
  const rg = (id: string, stops: Stop[], cx = 0.5, cy = 0.5) =>
    `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".5">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;
  const defs = [
    lg("gGold", [
      [0, "#fff4c8"],
      [0.36, "#e6bb5e"],
      [0.52, "#93641f"],
      [0.7, "#f2d17c"],
      [1, "#86591d"],
    ]),
    lg(
      "gGoldH",
      [
        [0, "#8a5f22"],
        [0.3, "#f6dc8c"],
        [0.5, "#b88a3a"],
        [0.75, "#fff1c1"],
        [1, "#8a5f22"],
      ],
      1,
      0,
    ),
    lg("gPlaster", [
      [0, "#f0e2c6"],
      [1, "#e0cba5"],
    ]),
    lg("gWood", [
      [0, "#31503e"],
      [1, "#1b2e23"],
    ]),
    lg(
      "gWoodH",
      [
        [0, "#18291f"],
        [0.45, "#365744"],
        [1, "#18291f"],
      ],
      1,
      0,
    ),
    lg("gInt", [
      [0, "#8a5d3c"],
      [0.55, "#5e3d28"],
      [1, "#3a251a"],
    ]),
    lg(
      "gRefl",
      [
        [0, "#fff", 0],
        [0.27, "#fff", 0.26],
        [0.29, "#fff", 0.04],
        [0.44, "#fff", 0.14],
        [0.48, "#fff", 0],
        [1, "#fff", 0.05],
      ],
      1,
      1,
    ),
    lg("gSkyR", [
      [0, "#c4dcea", 0.5],
      [0.45, "#c4dcea", 0],
    ]),
    lg(
      "gZinc",
      [
        [0, "#79838a"],
        [0.28, "#e9eef0"],
        [0.55, "#a3adb3"],
        [1, "#5f686e"],
      ],
      1,
      0,
    ),
    lg("gAwn", [
      [0, "#000", 0.42],
      [0.5, "#000", 0.05],
      [1, "#fff", 0.14],
    ]),
    lg("gCast", [
      [0, "#2a1a0c", 0.55],
      [1, "#2a1a0c", 0],
    ]),
    lg(
      "gIron",
      [
        [0, "#0b0b0b"],
        [0.42, "#55534f"],
        [1, "#101010"],
      ],
      1,
      0,
    ),
    lg(
      "gTerra",
      [
        [0, "#8b4529"],
        [0.35, "#d98058"],
        [1, "#6f351f"],
      ],
      1,
      0,
    ),
    lg("gStone", [
      [0, "#ece3d3"],
      [1, "#c9bca6"],
    ]),
    lg("gBrickShade", [
      [0, "#000", 0],
      [0.7, "#000", 0.05],
      [1, "#000", 0.25],
    ]),
    lg("gGlassUp", [
      [0, "#5d7486"],
      [0.5, "#2c3b48"],
      [1, "#1f2a33"],
    ]),
    lg(
      "gRake",
      [
        [0, "#fff8e8", 0.9],
        [0.6, "#fff8e8", 0],
        [1, "#fff8e8", 0],
      ],
      1,
      1,
    ),
    lg("gWicker", [
      [0, "#d8b57a"],
      [1, "#a47b45"],
    ]),
    lg("gLeather", [
      [0, "#7a4a2a"],
      [1, "#4a2a16"],
    ]),
    // fascia: deep bottle green lacquer, a touch lighter at the top where the light catches it
    lg("gFascia", [
      [0, "#27473a"],
      [0.55, "#1c3529"],
      [1, "#142a20"],
    ]),
    lg("gAlu", [
      [0, "#e9e6df"],
      [0.5, "#b9b4aa"],
      [1, "#d8d4cc"],
    ]),
    // street lamp light falling to the pavement
    lg("gCone", [
      [0, "#ffe2a0", 0.55],
      [1, "#ffcf7a", 0],
    ]),
    rg(
      "gLitWin",
      [
        [0, "#ffe7a8"],
        [0.7, "#f6b968"],
        [1, "#d98c45"],
      ],
      0.5,
      0.35,
    ),
    rg("gWarm", [
      [0, "#ffd690", 0.95],
      [0.45, "#ffb35c", 0.38],
      [1, "#ff9a3c", 0],
    ]),
    rg(
      "gBall",
      [
        [0, "#8bb062"],
        [0.65, "#3f6630"],
        [1, "#22391b"],
      ],
      0.38,
      0.32,
    ),
    rg("gStain", [
      [0, "#a88a5c", 0.22],
      [1, "#a88a5c", 0],
    ]),
    rg(
      "gBulb",
      [
        [0, "#fff8de"],
        [1, "#f2c66a"],
      ],
      0.4,
      0.35,
    ),
    rg(
      "fRed",
      [
        [0, "#e0465e"],
        [0.6, "#b0162f"],
        [1, "#6e0a1b"],
      ],
      0.38,
      0.32,
    ),
    rg(
      "fPink",
      [
        [0, "#ffd0dc"],
        [0.6, "#f08aa6"],
        [1, "#c1557a"],
      ],
      0.38,
      0.32,
    ),
    rg(
      "fWhite",
      [
        [0, "#ffffff"],
        [0.7, "#f3ece0"],
        [1, "#cdbfa8"],
      ],
      0.38,
      0.32,
    ),
    rg(
      "fPeach",
      [
        [0, "#ffe2c8"],
        [0.6, "#f7ac84"],
        [1, "#d07450"],
      ],
      0.38,
      0.32,
    ),
    rg(
      "fSun",
      [
        [0, "#ffe58a"],
        [0.7, "#f4b41c"],
        [1, "#c98306"],
      ],
      0.4,
      0.35,
    ),
    rg(
      "fLilac",
      [
        [0, "#e9d6f5"],
        [0.6, "#b58ad6"],
        [1, "#7d55a8"],
      ],
      0.4,
      0.35,
    ),
    `<clipPath id="cBuilt"><rect x="-400" y="-90" width="870" height="1200"/><polygon points="458,-4 1142,-4 1096,-160 504,-160"/><rect x="742" y="-152" width="116" height="160"/><rect x="1004" y="-252" width="58" height="260"/><rect x="460" y="-10" width="680" height="1200"/><rect x="1130" y="80" width="900" height="1200"/></clipPath>`,
  ].join("");

  /* ---------- helpers ---------- */
  const rect = (x: number, y: number, w: number, h: number, f: string, extra = "") =>
    `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${f}" ${extra}/>`;
  /** A cast-iron street lamp: plinth, fluted post, scroll brackets and a four-pane lantern. Its light is added with the glows. */
  const streetLamp = (x: number) => {
    const t = LAMP_TOP, b = LAMP_BASE;
    let o = `<ellipse cx="${x + 6}" cy="${b}" rx="34" ry="6" fill="rgba(30,18,8,.4)"/>`;
    o += rect(x - 17, b - 32, 34, 32, "url(#gIron)") + rect(x - 20, b - 36, 40, 6, "#151514") + rect(x - 12, b - 52, 24, 16, "url(#gIron)");
    o += `<path d="M${x - 6} ${b - 52} L${x - 3.6} ${t + 86} H${x + 3.6} L${x + 6} ${b - 52} Z" fill="url(#gIron)"/>`;
    o += `<path d="M${x - 1.5} ${b - 60} V${t + 96}" stroke="rgba(255,255,255,.12)" stroke-width="1"/>`;
    for (const y of [b - 140, t + 150, t + 86]) o += rect(x - 6.5, y, 13, 5, "#141413");
    o += `<path d="M${x} ${t + 92} c-4 -14 -22 -10 -20 2 c1 7 9 7 9 1" stroke="#141413" stroke-width="2.6" fill="none"/>`;
    o += `<path d="M${x} ${t + 92} c4 -14 22 -10 20 2 c-1 7 -9 7 -9 1" stroke="#141413" stroke-width="2.6" fill="none"/>`;
    o += `<path d="M${x - 12} ${t + 80} h24 l-4 6 h-16z" fill="#141413"/>`;
    o += `<path d="M${x - 17} ${t + 30} h34 l-5 50 h-24z" fill="#fbe7b4" stroke="#141413" stroke-width="3"/>`;
    o += `<path d="M${x} ${t + 30} v50 M${x - 15} ${t + 52} h30" stroke="#141413" stroke-width="1.4"/>`;
    o += `<circle cx="${x}" cy="${t + 56}" r="6" fill="#fff9e4"/>`;
    o += `<path d="M${x - 24} ${t + 31} h48 l-12 -17 h-24z" fill="#161615"/><path d="M${x - 8} ${t + 14} l8 -10 l8 10z" fill="#161615"/><circle cx="${x}" cy="${t + 1}" r="3.5" fill="#161615"/>`;
    return o;
  };
  function flowers(cx: number, by: number, w: number, h: number, kinds: string[], n: number) {
    let s = "",
      heads = "",
      leaves = "";
    for (let i = 0; i < n; i++) {
      const x = cx + (rnd() - 0.5) * w,
        y = by - h * 0.2 - rnd() * h * 0.8,
        k = pick(kinds),
        r = k === "baby" ? 2.2 : 5 + rnd() * 3;
      s += `<path d="M${r1(cx + (rnd() - 0.5) * w * 0.3)} ${by + 6} Q${r1(cx)} ${r1((by + y) / 2)} ${r1(x)} ${r1(y)}" stroke="#3f6a2c" stroke-width="1.2" fill="none"/>`;
      if (i % 2 === 0)
        leaves += `<ellipse cx="${r1(x + (rnd() - 0.5) * 10)}" cy="${r1(y + 8)}" rx="7" ry="2.8" fill="${pick(["#4f7a36", "#3c6229", "#5f8c42"])}" transform="rotate(${r1(rnd() * 140 - 70)} ${r1(x)} ${r1(y + 8)})"/>`;
      if (k === "sun")
        heads += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r + 1.5)}" fill="url(#fSun)"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.48)}" fill="#5a3412"/>`;
      else if (k === "baby")
        for (let j = 0; j < 5; j++)
          heads += `<circle cx="${r1(x + (rnd() - 0.5) * 12)}" cy="${r1(y + (rnd() - 0.5) * 10)}" r="${r1(1.4 + rnd())}" fill="#fffdf6"/>`;
      else if (k === "lilac") heads += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r * 0.7)}" ry="${r1(r * 1.4)}" fill="url(#fLilac)"/>`;
      else
        heads += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="url(#${k})"/><path d="M${r1(x - r * 0.45)} ${r1(y)} a${r1(r * 0.45)} ${r1(r * 0.45)} 0 1 1 ${r1(r * 0.6)} ${r1(r * 0.3)}" stroke="rgba(60,0,10,.35)" stroke-width=".9" fill="none"/>`;
    }
    return s + leaves + heads;
  }
  function img(x: number, y: number, w: number, h: number, p: Pic | undefined, frame = "#fff") {
    // always a group, even when empty, so the street splits the same way whatever photos there are (see splitStreet)
    if (!p) return `<g class="pic"></g>`;
    return `<g class="pic"><rect x="${r1(x - 2)}" y="${r1(y - 2)}" width="${r1(w + 4)}" height="${r1(h + 4)}" fill="${frame}" rx="1"/><image href="${pic(p)}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" preserveAspectRatio="xMidYMid slice"/></g>`;
  }

  let S = `<defs>${defs}</defs>`;

  /* ---------- left neighbour: old brick ---------- */
  S += rect(-400, -80, 870, 900, "#8e4a36");
  for (let y = -80, row = 0; y < 790; y += 21, row++) {
    for (let x = -400 - (row % 2) * 30; x < 470; x += 60) {
      const c = pick(["#a5573f", "#9a4d37", "#b0614a", "#8d4431", "#a85a3c", "#94503a"]);
      S += rect(x + 1.5, y + 1.5, 57, 18, c);
    }
  }
  S += rect(-400, -80, 870, 900, "url(#gBrickShade)");
  S += rect(-400, -92, 870, 22, "#d8ccb6") + rect(-400, -70, 870, 8, "#a59379");
  for (const wx of [-230, 40, 260]) {
    S +=
      rect(wx - 10, 108, 130, 16, "#d6cab3") +
      rect(wx, 124, 110, 180, "#efe7d6") +
      rect(wx + 8, 132, 94, 164, "url(#gGlassUp)") +
      rect(wx + 53, 132, 4, 164, "#efe7d6") +
      rect(wx + 8, 210, 94, 4, "#efe7d6") +
      rect(wx + 8, 132, 94, 164, "url(#gRefl)") +
      rect(wx - 8, 304, 126, 10, "#d6cab3") +
      rect(wx - 8, 314, 126, 8, "url(#gCast)");
  }
  // ground floor: closed old shop with arched window
  S +=
    `<path d="M190 770 V600 A115 90 0 0 1 420 600 V770 Z" fill="#3d2a1f"/><path d="M202 762 V604 A103 80 0 0 1 408 604 V762 Z" fill="url(#gInt)"/>
<path d="M202 762 V604 A103 80 0 0 1 408 604 V762 Z" fill="url(#gRefl)"/><rect x="303" y="530" width="4" height="232" fill="#3d2a1f"/>` +
    rect(180, 762, 250, 12, "url(#gStone)") +
    rect(-400, 770, 870, 20, "#6e3a2a");
  S += `<rect x="460" y="-80" width="9" height="870" fill="#5d5a55"/><rect x="460" y="-80" width="3" height="870" fill="#8d8a84"/>`;
  // wall lantern
  S += `<path d="M440 486 h10 v6 h-10z" fill="#1d1d1b"/><path d="M432 492 h26 l-4 34 h-18z" fill="#f4dca0" stroke="#1d1d1b" stroke-width="3"/><rect x="430" y="488" width="30" height="5" fill="#1d1d1b"/>`;

  /* ---------- right neighbour: sage plaster ---------- */
  S += rect(1130, 90, 900, 700, "#c3ccb4");
  for (let i = 0; i < 9; i++)
    S += `<ellipse cx="${r1(1150 + rnd() * 800)}" cy="${r1(150 + rnd() * 600)}" rx="${r1(60 + rnd() * 120)}" ry="${r1(40 + rnd() * 90)}" fill="url(#gStain)"/>`;
  S += rect(1130, 78, 900, 20, "#e4dccb") + rect(1130, 98, 900, 10, "#9ea691") + rect(1130, 108, 900, 18, "url(#gCast)");
  for (const wx of [1230, 1470, 1710]) {
    S += rect(wx - 34, 196, 30, 160, "#7d9bb0") + rect(wx + 104, 196, 30, 160, "#7d9bb0");
    for (let ly = 204; ly < 352; ly += 9) S += rect(wx - 31, ly, 24, 2.4, "#5f7d92") + rect(wx + 107, ly, 24, 2.4, "#5f7d92");
    S +=
      rect(wx, 196, 100, 160, "#f3ede2") +
      rect(wx + 7, 203, 86, 146, "url(#gGlassUp)") +
      rect(wx + 48, 203, 4, 146, "#f3ede2") +
      rect(wx + 7, 203, 86, 146, "url(#gRefl)") +
      rect(wx - 6, 356, 112, 9, "#e4dccb") +
      rect(wx - 6, 365, 112, 8, "url(#gCast)");
  }
  S +=
    `<path d="M1440 790 V610 A45 45 0 0 1 1530 610 V790Z" fill="#f0ead9"/><path d="M1448 790 V612 A37 37 0 0 1 1522 612 V790Z" fill="#3c5e78"/>
<path d="M1452 606 A33 33 0 0 1 1518 606 Z" fill="url(#gGlassUp)"/>` +
    rect(1454, 620, 26, 74, "#33536b") +
    rect(1490, 620, 26, 74, "#33536b") +
    rect(1454, 704, 26, 74, "#33536b") +
    rect(1490, 704, 26, 74, "#33536b") +
    `<circle cx="1512" cy="700" r="3.5" fill="url(#gGold)"/>`;
  S +=
    rect(1590, 580, 190, 180, "#f0ead9") +
    rect(1598, 588, 174, 164, "url(#gInt)") +
    rect(1598, 588, 174, 164, "url(#gRefl)") +
    rect(1682, 588, 4, 164, "#f0ead9") +
    rect(1584, 758, 202, 10, "url(#gStone)");
  S += rect(1130, 768, 900, 22, "#9fa892") + rect(1130, 100, 24, 690, "url(#gCast)");
  // shop casts a soft shadow on the right neighbour
  S += lg(
    "gSideSh",
    [
      [0, "#2a1a0c", 0.35],
      [1, "#2a1a0c", 0],
    ],
    1,
    0,
  );
  S += `<rect x="1130" y="98" width="40" height="692" fill="url(#gSideSh)"/>`;

  /* ---------- roof, dormer and chimney (seen on taller screens) ---------- */
  S += rect(1010, -230, 46, 120, "#9a4d37") + rect(1004, -238, 58, 12, "#7a7466") + rect(1016, -252, 12, 16, "#8d4a35") + rect(1036, -252, 12, 16, "#8d4a35");
  S += lg("gSlate", [
    [0, "#5d6670"],
    [1, "#3d454e"],
  ]);
  S += `<polygon points="458,-4 1142,-4 1096,-150 504,-150" fill="url(#gSlate)"/>`;
  for (let y = -12, row = 0; y > -150; y -= 11, row++) {
    const inset = (-y / 146) * 46;
    for (let x = 458 + inset - (row % 2) * 9; x < 1142 - inset; x += 18)
      S += `<path d="M${r1(x)} ${y} q9 7 18 0" stroke="rgba(20,26,32,.45)" stroke-width="1.2" fill="none"/>`;
  }
  S += rect(498, -158, 604, 10, "#2f353c");
  S +=
    rect(752, -112, 96, 96, "#efe5d2") +
    `<polygon points="742,-110 800,-150 858,-110" fill="#e3d6bd"/><polygon points="752,-112 800,-142 848,-112" fill="#c9b99c"/>` +
    rect(762, -102, 76, 80, "url(#gGlassUp)") +
    rect(798, -102, 4, 80, "#efe5d2") +
    rect(762, -64, 76, 4, "#efe5d2") +
    rect(762, -102, 76, 80, "url(#gRefl)");
  S += `<ellipse cx="800" cy="-60" rx="70" ry="60" fill="url(#gWarm)" class="glow"/>`;

  /* ---------- the shop: upper floor ---------- */
  S += rect(470, 30, 660, 310, "url(#gPlaster)");
  for (let i = 0; i < 7; i++)
    S += `<ellipse cx="${r1(500 + rnd() * 600)}" cy="${r1(60 + rnd() * 240)}" rx="${r1(50 + rnd() * 90)}" ry="${r1(30 + rnd() * 60)}" fill="url(#gStain)"/>`;
  // cornice with dentils
  S += rect(458, -4, 684, 16, "#efe5d2") + rect(458, 10, 684, 3, "#bfae8f") + rect(464, 13, 672, 13, "#e3d6bd") + rect(464, 26, 672, 4, "#b19d7c");
  for (let x = 470; x < 1130; x += 16) S += rect(x, 30, 9, 9, "#e8dcc5") + rect(x + 9, 30, 2, 9, "#bba989");
  S += rect(470, 39, 660, 26, "url(#gCast)");
  // upper window with shutters and lace curtain
  S += rect(646, 92, 62, 172, "#5f7d63") + rect(892, 92, 62, 172, "#5f7d63");
  for (let ly = 100; ly < 258; ly += 8) S += rect(651, ly, 52, 2.6, "#47604b") + rect(897, ly, 52, 2.6, "#47604b");
  S += rect(700, 84, 200, 12, "#e8dcc5") + rect(710, 96, 180, 168, "#f4eee2") + rect(718, 104, 164, 152, "url(#gGlassUp)");
  S += `<path d="M718 104 h70 v152 q-22 -40 -14 -90 q4 -36 -56 -62z" fill="#f7f1e4" opacity=".85"/><path d="M882 104 h-70 v152 q22 -40 14 -90 q-4 -36 56 -62z" fill="#f7f1e4" opacity=".85"/>`;
  S += rect(797, 104, 6, 152, "#f4eee2") + rect(718, 176, 164, 5, "#f4eee2") + rect(718, 104, 164, 152, "url(#gRefl)");
  S += rect(696, 264, 208, 30, "url(#gWood)") + rect(696, 264, 208, 4, "#46695a") + rect(696, 294, 208, 10, "url(#gCast)");
  S += `<g>${flowers(800, 266, 196, 34, ["fRed", "fPink", "fRed", "fWhite"], 26)}</g>`;
  // trailing ivy from the window box
  for (let k = 0; k < 7; k++) {
    const x0 = 706 + k * 31 + rnd() * 10,
      len = 20 + rnd() * 34;
    for (let j = 0; j < len; j += 6)
      S += `<ellipse cx="${r1(x0 + Math.sin(j / 7) * 4)}" cy="${r1(294 + j)}" rx="4.2" ry="2.6" fill="${pick(["#4b7a35", "#3a6328", "#5c8e43"])}" transform="rotate(${r1(rnd() * 90 - 45)} ${r1(x0)} ${r1(294 + j)})"/>`;
  }
  // rain streaks under sills
  S += `<rect x="712" y="304" width="176" height="24" fill="url(#gStain)" opacity=".7"/>`;
  // wisteria hanging from the cornice on the left
  S += `<path d="M470 44 Q540 60 600 46 T690 52" stroke="#5b4630" stroke-width="3" fill="none"/>`;
  for (let k = 0; k < 14; k++) {
    const x = 478 + k * 15 + rnd() * 8,
      y = 46 + Math.sin(k) * 5,
      l = 30 + rnd() * 60;
    S += `<path d="M${r1(x - 7)} ${r1(y)} Q${r1(x)} ${r1(y + l * 1.2)} ${r1(x + 7)} ${r1(y)} Z" fill="url(#fLilac)" opacity=".95"/>`;
    S += `<ellipse cx="${r1(x + 6)}" cy="${r1(y + 4)}" rx="9" ry="3.4" fill="#5d8a40" transform="rotate(${r1(rnd() * 60 - 30)} ${r1(x + 6)} ${r1(y + 4)})"/>`;
  }

  /* ---------- fascia: a modern light board ---------- */
  // A matte box sign in a slim aluminium frame, like a mall shop front. The lit script letters are drawn
  // later, above the evening and night tints, so they stay bright when the street goes dark.
  S += rect(458, 318, 684, 12, "#efe5d2") + rect(458, 330, 684, 4, "#ad9a78");
  S += rect(472, 332, 656, 94, "#0f1f17") + rect(474, 334, 652, 90, "url(#gGoldH)") + rect(478, 338, 644, 82, "url(#gFascia)");
  S += rect(478, 338, 644, 3, "rgba(255,255,255,.10)") + rect(478, 414, 644, 6, "rgba(0,0,0,.22)");
  // a fine inner brass line, like a lacquered sign board
  S += `<rect x="486" y="345" width="628" height="68" fill="none" stroke="url(#gGoldH)" stroke-width="1" opacity=".55"/>`;
  /* ---------- shopfront ---------- */
  S += rect(470, 420, 660, 370, "url(#gWood)");
  // windows
  const WIN: [number, string, Pic[], Pic[]][] = [
    [520, "Fresh Flowers", bq.slice(0, 3), bq.slice(3, 5)],
    [882, "Cakes & Gifts", ck.slice(0, 3), ck.slice(3, 5).length ? ck.slice(3, 5) : bq.slice(5, 7)],
  ];
  for (const [wx, word, top, low] of WIN) {
    const W = 198;
    S += rect(wx - 8, 520, W + 16, 226, "#16261c") + rect(wx - 4, 524, W + 8, 218, "#3c5d4a");
    S += `<g class="win">` + rect(wx, 528, W, 210, "url(#gInt)");
    S += `<ellipse cx="${wx + W / 2}" cy="560" rx="120" ry="70" fill="url(#gWarm)" opacity=".55"/>`;
    S += rect(wx, 642, W, 6, "#9b6a3e") + rect(wx, 648, W, 5, "rgba(0,0,0,.35)");
    top.forEach((p, i) => (S += img(wx + 16 + i * 60, 580, 46, 58, p)));
    low.forEach((p, i) => (S += img(wx + 22 + i * 86, 662, 68, 76, p)));
    S += rect(wx, 528, W, 40, "url(#gSkyR)") + rect(wx, 528, W, 210, "url(#gRefl)") + `</g>`;
    S += rect(wx, 566, W, 6, "#2e4a3a") + rect(wx + W / 2 - 3, 528, 6, 38, "#2e4a3a");
    S += `<text x="${wx + W / 2}" y="557" text-anchor="middle" style="font-family:var(--font-script-family)" font-size="26" fill="url(#gGold)">${word}</text>`;
    S += rect(wx - 12, 740, W + 24, 10, "url(#gStone)") + rect(wx - 12, 750, W + 24, 6, "url(#gCast)");
    S +=
      rect(wx - 4, 756, W + 8, 32, "url(#gWood)") +
      `<rect x="${wx + 6}" y="761" width="${W - 12}" height="22" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2"/><rect x="${wx + 8}" y="763" width="${W - 16}" height="18" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="1"/>`;
  }
  // door recess and the room behind it
  S += rect(736, 510, 128, 280, "#0f1a13");
  S += `<clipPath id="cDoor"><rect x="748" y="522" width="104" height="268"/></clipPath><g clip-path="url(#cDoor)">` + rect(748, 522, 104, 268, "url(#gInt)");
  S += `<ellipse cx="800" cy="560" rx="90" ry="80" fill="url(#gWarm)" opacity=".8"/>`;
  S += rect(748, 618, 104, 5, "#9b6a3e") + img(758, 576, 34, 40, bq[5] || bq[0]) + img(808, 576, 34, 40, ck[3] || ck[0]);
  S += rect(748, 690, 104, 40, "#6b4329") + rect(748, 690, 104, 4, "#a0704a") + flowers(800, 690, 50, 34, ["fPink", "fWhite", "fPeach"], 10);
  for (let ty = 0; ty < 6; ty++) for (let tx = 0; tx < 9; tx++) S += rect(748 + tx * 12, 730 + ty * 10, 12, 10, (tx + ty) % 2 ? "#e9dfcc" : "#7a5a44");
  S += `</g>`;
  S += `<polygon points="736,510 748,522 748,790 736,790" fill="#22382a"/><polygon points="864,510 852,522 852,790 864,790" fill="#0b130e"/>`;
  S += rect(726, 786, 148, 10, "url(#gStone)");
  // pilasters
  for (const px of [470, 1098]) {
    S +=
      rect(px, 420, 32, 370, "url(#gWoodH)") +
      rect(px - 4, 420, 40, 16, "#2c4636") +
      rect(px - 4, 772, 40, 18, "#2c4636") +
      rect(px + 12, 446, 2, 320, "rgba(255,255,255,.1)");
  }
  // sun shadow from the awning on the shopfront
  S += rect(470, 500, 660, 70, "url(#gCast)");
  // awning in perspective
  const N = 18,
    tx0 = 486,
    tx1 = 1114,
    bx0 = 452,
    bx1 = 1148,
    ty = 420,
    byy = 500;
  S += rect(482, 412, 636, 12, "#1a2a20");
  for (let i = 0; i < N; i++) {
    const a = tx0 + ((tx1 - tx0) * i) / N,
      b = tx0 + ((tx1 - tx0) * (i + 1)) / N,
      c = bx0 + ((bx1 - bx0) * (i + 1)) / N,
      d = bx0 + ((bx1 - bx0) * i) / N;
    const col = i % 2 ? "#f1e9d8" : "#2b4838";
    S += `<polygon points="${r1(a)},${ty} ${r1(b)},${ty} ${r1(c)},${byy} ${r1(d)},${byy}" fill="${col}"/>`;
    S += `<path d="M${r1(d)} ${byy} H${r1(c)} V${byy + 8} Q${r1((c + d) / 2)} ${byy + 30} ${r1(d)} ${byy + 8} Z" fill="${col}"/>`;
  }
  S += `<polygon points="${tx0},${ty} ${tx1},${ty} ${bx1},${byy} ${bx0},${byy}" fill="url(#gAwn)"/>`;
  S += rect(bx0, byy, bx1 - bx0, 10, "rgba(0,0,0,.12)");
  for (let i = 0; i < 5; i++) {
    const x = 560 + i * 120 + rnd() * 30;
    S += `<path d="M${r1(x)} ${ty} L${r1(x - 12)} ${byy}" stroke="rgba(0,0,0,.08)" stroke-width="6"/>`;
  }
  // festoon bulbs under the awning
  const bulbs: number[][] = [];
  let wire = "M482 528";
  for (let s = 0; s < 3; s++) {
    const x0 = 482 + s * 212,
      x1 = x0 + 212;
    wire += ` Q${x0 + 106} 552 ${x1} 528`;
    for (let k = 1; k < 7; k++) {
      const t = k / 7,
        x = x0 + (x1 - x0) * t,
        y = 528 + 4 * 12 * t * (1 - t) * 0.0 + (24 * 4 * t * (1 - t)) / 2;
      bulbs.push([r1(x), r1(y + 4)]);
    }
  }
  S += `<path d="${wire}" stroke="#1b1b19" stroke-width="1.4" fill="none"/>`;
  for (const [x, y] of bulbs)
    S += `<rect x="${x - 1}" y="${y - 5}" width="2" height="3" fill="#2a2a26"/><circle cx="${x}" cy="${y}" r="3.4" fill="url(#gBulb)"/>`;
  // blade sign bracket (the sign itself swings in its own layer)
  S += `<path d="M1130 452 H1180" stroke="#141414" stroke-width="3.5"/><path d="M1130 476 Q1150 452 1176 453" stroke="#141414" stroke-width="2" fill="none"/><circle cx="1182" cy="452" r="3.5" fill="#141414"/>`;

  /* ---------- pavement ---------- */
  S += rect(-400, 790, 2400, 400, "#6f665b");
  for (let y = 791, h = 9; y < 1000; y += h + 2, h *= 1.16) {
    for (let x = -400 - rnd() * 30; x < 2000; ) {
      const w = h * (1.5 + rnd() * 0.8);
      S += `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(h * 0.35)}" fill="${pick(["#b9ad9a", "#a99d8a", "#c3b7a4", "#9f9381", "#b2a794", "#bdb09b"])}"/>`;
      x += w + 2;
    }
  }
  S += rect(-400, 790, 2400, 26, "url(#gCast)");

  /* ---------- street things ---------- */
  const shadow = (cx: number, cy: number, rx: number, ry = 6) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="rgba(30,18,8,.35)"/>`;
  // street lamps on both sides of the shop, at the kerb
  for (const lx of LAMPS) S += streetLamp(lx);
  // topiary in terracotta pots by the door
  for (const px of [708, 892]) {
    S +=
      shadow(px, 822, 30) +
      `<path d="M${px - 24} 778 h48 l-6 42 h-36z" fill="url(#gTerra)"/>` +
      rect(px - 27, 772, 54, 9, "#b8673f") +
      rect(px - 2, 742, 4, 32, "#5b3d22");
    S += `<circle cx="${px}" cy="730" r="30" fill="url(#gBall)"/>`;
    for (let k = 0; k < 26; k++) {
      const a = rnd() * 6.28,
        rr = rnd() * 27;
      S += `<circle cx="${r1(px + Math.cos(a) * rr)}" cy="${r1(730 + Math.sin(a) * rr)}" r="${r1(2 + rnd() * 2.5)}" fill="${pick(["#4f7a36", "#3d632a", "#6c9a4b", "#355a24"])}" opacity=".8"/>`;
    }
  }
  // flower bench with zinc buckets
  S +=
    shadow(1000, 836, 100, 7) +
    rect(916, 794, 176, 10, "#8a5a34") +
    rect(916, 804, 176, 4, "#5d3b20") +
    rect(924, 804, 8, 30, "#6d4527") +
    rect(1076, 804, 8, 30, "#6d4527");
  const BK: [number, string[]][] = [
    [944, ["fRed"]],
    [986, ["fPink", "baby"]],
    [1028, ["sun"]],
    [1068, ["fWhite", "fPeach", "baby"]],
  ];
  for (const [x, k] of BK) {
    S += flowers(x, 758, 40, 52, k, 12);
    S += `<path d="M${x - 17} 756 h34 l-4 38 h-26z" fill="url(#gZinc)"/><ellipse cx="${x}" cy="756" rx="17" ry="3.5" fill="#5f686e"/><path d="M${x - 16} 770 h32" stroke="rgba(0,0,0,.15)"/>`;
  }
  S +=
    shadow(1120, 844, 26) +
    flowers(1120, 790, 46, 70, ["lilac", "fLilac", "lilac"], 14) +
    `<path d="M1100 788 h40 l-5 52 h-30z" fill="url(#gZinc)"/><ellipse cx="1120" cy="788" rx="20" ry="4" fill="#5f686e"/>`;
  S += `<g transform="rotate(-6 1006 808)"><rect x="986" y="806" width="40" height="20" fill="#f6efdf" stroke="#c9b997"/><text x="1006" y="821" text-anchor="middle" style="font-family:var(--font-hand)" font-size="12" fill="#7a2433">fresh!</text></g>`;
  // vintage bicycle with a basket of flowers
  {
    const R = 36,
      cy = 796,
      rx = 542,
      fx = 644;
    S += shadow(594, 834, 80, 6);
    for (const wx of [rx, fx]) {
      S += `<circle cx="${wx}" cy="${cy}" r="${R}" fill="none" stroke="#1c1c1a" stroke-width="4.5"/><circle cx="${wx}" cy="${cy}" r="${R - 4}" fill="none" stroke="#c7c7c2" stroke-width="1.4"/>`;
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * 6.283;
        S += `<path d="M${wx} ${cy} L${r1(wx + Math.cos(a) * (R - 4))} ${r1(cy + Math.sin(a) * (R - 4))}" stroke="#d6d6d0" stroke-width=".6"/>`;
      }
      S += `<circle cx="${wx}" cy="${cy}" r="3.2" fill="#9a9a94"/>`;
    }
    const fr = "#8fc0b3",
      B = [590, 800],
      Sx = [578, 744],
      H = [630, 742],
      Hb = [634, 758];
    const L = (a: number[], b: number[], w = 4.5) => `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${fr}" stroke-width="${w}" stroke-linecap="round"/>`;
    S += L([rx, cy], B) + L([rx, cy], Sx) + L(Sx, B) + L(Sx, H) + L(B, Hb) + L(Hb, [fx, cy], 3.5);
    S += `<path d="M${rx} ${cy} L590 800" stroke="#2a2a28" stroke-width="1.2"/><circle cx="590" cy="800" r="7" fill="none" stroke="#8a8a84" stroke-width="2"/>`;
    S += L(Sx, [575, 730], 3) + `<path d="M560 728 q15 -8 28 0 q-4 6 -14 6 q-10 0 -14 -6z" fill="url(#gLeather)"/>`;
    S += L(H, [628, 726], 3) + `<path d="M628 726 q-10 -6 -22 -2" stroke="#2a2a28" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    S += `<path d="M${rx - R + 4} ${cy - 6} A${R} ${R} 0 0 1 ${rx + 20} ${cy - R + 2}" stroke="${fr}" stroke-width="3" fill="none"/>`;
    S += flowers(660, 724, 56, 46, ["fPink", "fWhite", "baby", "fPeach"], 16);
    S += `<path d="M632 722 h58 l-5 32 h-48z" fill="url(#gWicker)"/>`;
    for (let k = 0; k < 6; k++) S += `<path d="M${634 + k * 10} 723 l-1 30" stroke="rgba(90,55,20,.45)" stroke-width="1"/>`;
    for (let k = 0; k < 3; k++) S += `<path d="M633 ${730 + k * 8} h56" stroke="rgba(90,55,20,.45)" stroke-width="1.2"/>`;
  }

  /* ---------- street life: the chowkidar, the phool wala's rehri and people passing by ---------- */
  type Folk = {
    x: number; y: number; h: number; skin: string; top: string; bottom: string;
    hair?: string; shoe?: string; female?: boolean; dupatta?: string; cap?: string; vest?: string; stache?: boolean; beard?: boolean;
    walk?: number; child?: boolean; extra?: string;
  };
  const SH = "rgba(0,0,0,.15)";
  /** A person in shalwar kameez, drawn 200 units tall around their feet and scaled to `h`. */
  function person(o: Folk) {
    const w = o.walk ?? 0, shoe = o.shoe ?? "#3a2a1e", hair = o.hair ?? "#1d1612";
    let g = "";
    // shalwar
    g += `<path d="M-19 -64 L${-17 - 6 * w} -9 L${-6 - 6 * w} -9 L-1 -64Z" fill="${o.bottom}"/><path d="M1 -64 L${6 + 6 * w} -9 L${17 + 6 * w} -9 L19 -64Z" fill="${o.bottom}"/>`;
    g += `<path d="M1 -64 L${6 + 6 * w} -9 L${17 + 6 * w} -9 L19 -64Z" fill="${SH}"/>`;
    g += `<ellipse cx="${-11.5 - 6 * w}" cy="-5" rx="8" ry="3.6" fill="${shoe}"/><ellipse cx="${11.5 + 6 * w}" cy="-5" rx="8" ry="3.6" fill="${shoe}"/>`;
    // neck and kameez
    g += `<rect x="-4.5" y="-175" width="9" height="10" fill="${o.skin}"/>`;
    g += `<path d="M-19 -166 Q0 -171 19 -166 L23 -120 L29 -60 Q0 -55 -29 -60 L-23 -120Z" fill="${o.top}"/>`;
    g += `<path d="M3 -168 Q12 -168 19 -166 L23 -120 L29 -60 Q16 -57 6 -56Z" fill="${SH}"/>`;
    g += `<path d="M0 -168 V-136 M-25.5 -61 L-23.6 -86 M25.5 -61 L23.6 -86" stroke="${SH}" stroke-width="1.6" fill="none"/>`;
    if (o.vest) g += `<path d="M-19 -166 L-6 -167 L-2 -140 L-2 -102 L-22 -104 L-23 -120Z" fill="${o.vest}"/><path d="M19 -166 L6 -167 L2 -140 L2 -102 L22 -104 L23 -120Z" fill="${o.vest}"/><path d="M19 -166 L6 -167 L2 -140 L2 -102 L22 -104 L23 -120Z" fill="${SH}"/>`;
    // arms
    for (const s of [-1, 1])
      g += `<path d="M${19 * s} -165 Q${27 * s} -160 ${28 * s} -140 L${30 * s} -116 L${22 * s} -115 L${20 * s} -140Z" fill="${o.top}"/><path d="M${30 * s} -116 L${22 * s} -115 L${23 * s} -105 L${29.5 * s} -105Z" fill="${o.skin}"/><ellipse cx="${26.5 * s}" cy="-100" rx="4.6" ry="5.6" fill="${o.skin}"/>`;
    g += `<path d="M28 -140 L30 -116 L24 -115Z" fill="${SH}"/>`;
    if (o.dupatta) g += `<path d="M-19 -150 Q0 -136 19 -150 L20 -142 Q0 -127 -20 -142Z" fill="${o.dupatta}"/><path d="M-19 -150 Q0 -136 19 -150" stroke="rgba(255,255,255,.3)" fill="none"/>`;
    // head
    const head =
      `<ellipse cx="-11.4" cy="-185" rx="2.4" ry="3.6" fill="${o.skin}"/><ellipse cx="11.4" cy="-185" rx="2.4" ry="3.6" fill="${o.skin}"/>` +
      `<ellipse cx="0" cy="-186" rx="11.5" ry="13.5" fill="${o.skin}"/><path d="M4 -199 Q12 -196 11.5 -186 Q11 -175 3 -172.6 Q8 -184 4 -199Z" fill="${SH}"/>` +
      `<circle cx="-4" cy="-186" r="1.15" fill="#22170f"/><circle cx="4" cy="-186" r="1.15" fill="#22170f"/>` +
      `<path d="M-4.5 -190 h3 M1.5 -190 h3" stroke="${hair}" stroke-width=".9"/>` +
      (o.beard ? `<path d="M-11.3 -186 Q-11 -169 0 -168 Q11 -169 11.3 -186 Q9 -175 0 -175.5 Q-9 -175 -11.3 -186Z" fill="${hair}"/>` : "") +
      (o.stache || o.beard ? `<path d="M-5.5 -178.6 Q0 -181.5 5.5 -178.6 Q2.5 -177.2 0 -178.6 Q-2.5 -177.2 -5.5 -178.6Z" fill="${hair}"/>` : `<path d="M-2.6 -177.2 Q0 -175.8 2.6 -177.2" stroke="#7d3b2c" stroke-width=".9" fill="none"/>`) +
      (o.female
        ? `<path d="M-11.8 -188 Q-12 -201 0 -200.5 Q12 -201 11.8 -188 Q8 -195 0 -195 Q-8 -195 -11.8 -188Z" fill="${hair}"/>`
        : `<path d="M-12 -187 Q-13 -202 0 -201.5 Q13 -202 12 -187 Q9 -196 0 -195.5 Q-9 -196 -12 -187Z" fill="${hair}"/>`) +
      (o.cap ? `<path d="M-11.6 -193 Q0 -207 11.6 -193 Q0 -196 -11.6 -193Z" fill="${o.cap}"/><path d="M-9 -197 Q0 -200 9 -197" stroke="${SH}" fill="none" stroke-dasharray="1.5 1.5"/>` : "");
    g += o.child ? `<g transform="translate(0 -170) scale(1.28) translate(0 170)">${head}</g>` : head;
    if (o.dupatta)
      g += `<path d="M-15 -186 Q-16 -206 0 -206 Q16 -206 15 -186 L19 -165 Q24 -138 22 -95 L16 -96 Q17 -138 12.5 -164 L12.5 -190 Q0 -205 -12.5 -190 L-12.5 -164 Q-17 -138 -16 -96 L-22 -95 Q-24 -138 -19 -165Z" fill="${o.dupatta}"/>` +
        `<path d="M12.5 -190 Q0 -205 -12.5 -190 M16 -96 L22 -95 M-16 -96 L-22 -95" stroke="#e3b54e" stroke-width="1.8" fill="none"/>`;
    return shadow(o.x, o.y + 1, o.h * 0.17, 5) + `<g transform="translate(${r1(o.x)} ${o.y}) scale(${(o.h / 200).toFixed(3)})">${g}${o.extra ?? ""}</g>`;
  }

  // The chowkidar on his white plastic chair beside the shop, a glass of chai in hand and his lathi resting by him.
  {
    const k = 1.06;
    let g = `<path d="M40 0 L29 -150" stroke="#7a5530" stroke-width="3" stroke-linecap="round"/>`;
    g += `<path d="M-24 -50 L-28 0 M24 -50 L28 0" stroke="#c9c7bf" stroke-width="5" stroke-linecap="round"/>`;
    g += `<path d="M-27 -50 L-29 -128 Q0 -140 29 -128 L27 -50Z" fill="#efeee8" stroke="#d1cfc6"/>`;
    for (const sx of [-15, -3, 9]) g += `<rect x="${sx}" y="-122" width="6" height="40" rx="3" fill="rgba(0,0,0,.14)"/>`;
    g += `<path d="M-34 -90 Q-38 -70 -32 -52 M34 -90 Q38 -70 32 -52" stroke="#e9e7e0" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    g += `<path d="M-32 -57 Q0 -61 32 -57 L33 -49 Q0 -45 -33 -49Z" fill="#f5f4ef" stroke="#d3d1c8"/>`;
    // trousers and boots
    const tr = "#262d40";
    g += `<path d="M-20 -60 L-21 -44 L-3 -44 L-2 -60Z M2 -60 L3 -44 L21 -44 L20 -60Z" fill="${tr}"/>`;
    g += `<path d="M-20 -46 L-18 -8 L-6 -8 L-4 -46Z M4 -46 L6 -8 L18 -8 L20 -46Z" fill="${tr}"/><path d="M4 -46 L6 -8 L18 -8 L20 -46Z" fill="${SH}"/>`;
    g += `<path d="M-30 -48 L-34 0 M30 -48 L34 0" stroke="#e4e2da" stroke-width="6" stroke-linecap="round"/>`;
    g += `<path d="M-21 -9 h16 q3 0 3 5 v3 h-21z M5 -9 h16 q2 0 2 5 v3 h-20z" fill="#141414"/>`;
    // shirt, belt, pockets, shoulder flaps, arm patch
    const sh = "#34466b", hand = "#b47a54";
    g += `<rect x="-4.5" y="-131" width="9" height="10" fill="${hand}"/>`;
    g += `<path d="M-20 -121 Q0 -126 20 -121 L22 -62 Q0 -58 -22 -62Z" fill="${sh}"/><path d="M4 -124 Q14 -124 20 -121 L22 -62 Q12 -60 6 -59Z" fill="${SH}"/>`;
    g += `<path d="M0 -124 V-66" stroke="rgba(0,0,0,.25)"/><rect x="-15" y="-112" width="10" height="10" fill="rgba(0,0,0,.12)"/><rect x="5" y="-112" width="10" height="10" fill="rgba(0,0,0,.12)"/>`;
    g += `<rect x="-22" y="-70" width="44" height="6" fill="#151515"/><rect x="-3" y="-70" width="6" height="6" fill="#c9a55a"/>`;
    g += `<rect x="-20" y="-123" width="9" height="3" fill="#151515"/><rect x="11" y="-123" width="9" height="3" fill="#151515"/>`;
    g += `<path d="M-20 -120 Q-28 -115 -28 -96 L-26 -70 L-18 -70 L-19 -96Z" fill="${sh}"/><path d="M-27 -110 h7 v8 h-7z" fill="#c9a55a" opacity=".8"/><ellipse cx="-19" cy="-63" rx="5" ry="5.5" fill="${hand}"/>`;
    g += `<path d="M20 -120 Q28 -115 28 -96 L24 -78 L14 -78 L19 -96Z" fill="${sh}"/><path d="M20 -120 Q28 -115 28 -96 L24 -78 L20 -79Z" fill="${SH}"/>`;
    g += `<path d="M7 -93 h11 l-1.4 13 h-8.2z" fill="#b0652b" stroke="rgba(255,255,255,.7)" stroke-width=".7"/><ellipse cx="12.5" cy="-93" rx="5.5" ry="1.4" fill="#d79a5c"/><ellipse cx="14" cy="-80" rx="5.2" ry="4.6" fill="${hand}"/>`;
    // head and peaked cap
    g += `<ellipse cx="-11.4" cy="-133" rx="2.4" ry="3.6" fill="${hand}"/><ellipse cx="11.4" cy="-133" rx="2.4" ry="3.6" fill="${hand}"/><ellipse cx="0" cy="-134" rx="11.5" ry="13.5" fill="${hand}"/><path d="M4 -147 Q12 -144 11.5 -134 Q11 -123 3 -120.6 Q8 -132 4 -147Z" fill="${SH}"/>`;
    g += `<circle cx="-4" cy="-134" r="1.15" fill="#22170f"/><circle cx="4" cy="-134" r="1.15" fill="#22170f"/><path d="M-7 -126.4 Q0 -130.5 7 -126.4 Q3.5 -123.6 0 -126 Q-3.5 -123.6 -7 -126.4Z" fill="#1d1612"/>`;
    g += `<path d="M-13 -141 Q-15 -157 0 -157 Q15 -157 13 -141Z" fill="#26324d"/><rect x="-13" y="-144" width="26" height="5" fill="#111"/><path d="M-12 -140 Q0 -135 12 -140 L12 -138 Q0 -131 -12 -138Z" fill="#0d0d0d"/><circle cx="0" cy="-149" r="2.2" fill="#d6b35c"/>`;
    S += shadow(434, 846, 44, 6) + `<g transform="translate(434 846) scale(${k})">${g}</g>`;
  }

  // A father and his daughter with a balloon, walking past the old brick shop.
  S += person({
    x: 190, y: 852, h: 124, skin: "#c68a62", top: "#f2c94c", bottom: "#e88aa8", hair: "#2a1a12", female: true, child: true, walk: 0.6,
    extra: `<path d="M-27 -98 Q-46 -190 -40 -330" stroke="#ddd" stroke-width="1.4" fill="none"/><ellipse cx="-40" cy="-356" rx="20" ry="25" fill="#d8344a"/><ellipse cx="-47" cy="-366" rx="5" ry="8" fill="rgba(255,255,255,.35)"/><path d="M-43 -331 h6 l-3 4z" fill="#b02a3c"/>`,
  });
  S += person({ x: 248, y: 855, h: 216, skin: "#b47a54", top: "#f4f1e8", bottom: "#ece7da", vest: "#6b4a2e", cap: "#f4f1e8", stache: true, walk: -0.8 });

  // The phool wala's rehri: painted cart, roses, marigolds and garlands under a striped canopy.
  {
    const ox = 1150, oy = 848;
    S += person({ x: ox + 80, y: oy - 10, h: 206, skin: "#a86d48", top: "#8c8f86", bottom: "#7c7f77", hair: "#4a4a46", cap: "#f1eee6", beard: true, dupatta: undefined, vest: "#5a4636" });
    S += shadow(ox + 70, oy + 2, 105, 7);
    // canopy poles and handles behind the bed
    S += `<path d="M${ox + 4} ${oy - 118} V${oy - 256} M${ox + 146} ${oy - 118} V${oy - 256}" stroke="#a9834f" stroke-width="3.5"/>`;
    S += `<path d="M${ox + 2} ${oy - 108} L${ox - 40} ${oy - 90} M${ox + 2} ${oy - 114} L${ox - 34} ${oy - 100}" stroke="#7b5432" stroke-width="4" stroke-linecap="round"/>`;
    S += `<path d="M${ox + 6} ${oy - 96} L${ox + 3} ${oy}" stroke="#6d4a2b" stroke-width="4" stroke-linecap="round"/>`;
    // wheels
    for (const wx of [ox + 34, ox + 118]) {
      const cy = oy - 33, R = 32;
      S += `<path d="M${wx} ${cy} L${wx - 9} ${oy - 94} M${wx} ${cy} L${wx + 9} ${oy - 94}" stroke="#2a2a28" stroke-width="3"/>`;
      S += `<circle cx="${wx}" cy="${cy}" r="${R}" fill="none" stroke="#1c1c1a" stroke-width="5"/><circle cx="${wx}" cy="${cy}" r="${R - 4}" fill="none" stroke="#bdbdb6" stroke-width="1.4"/>`;
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * 6.283;
        S += `<path d="M${wx} ${cy} L${r1(wx + Math.cos(a) * (R - 4))} ${r1(cy + Math.sin(a) * (R - 4))}" stroke="#d0d0ca" stroke-width=".6"/>`;
      }
      S += `<circle cx="${wx}" cy="${cy}" r="4" fill="#8a8a84"/>`;
    }
    // the load: rose petals, two buckets of roses, a heap of marigolds
    S += `<path d="M${ox + 4} ${oy - 118} Q${ox + 30} ${oy - 156} ${ox + 58} ${oy - 118}Z" fill="#9e1028"/>`;
    for (let i = 0; i < 60; i++) {
      const t = rnd(), x = ox + 6 + t * 50, top = oy - 118 - Math.sin(t * Math.PI) * 18;
      S += `<ellipse cx="${r1(x)}" cy="${r1(top + rnd() * (oy - 118 - top))}" rx="2.6" ry="1.8" fill="${pick(["#c8173a", "#e02a4c", "#a50f2c", "#d9234a"])}" transform="rotate(${r1(rnd() * 180)} ${r1(x)} ${r1(top)})"/>`;
    }
    S += flowers(ox + 74, oy - 140, 26, 40, ["fRed"], 11) + `<path d="M${ox + 62} ${oy - 142} h24 l-3 24 h-18z" fill="url(#gZinc)"/><ellipse cx="${ox + 74}" cy="${oy - 142}" rx="12" ry="2.6" fill="#5f686e"/>`;
    S += flowers(ox + 100, oy - 140, 26, 40, ["fPink", "fWhite"], 11) + `<path d="M${ox + 88} ${oy - 142} h24 l-3 24 h-18z" fill="url(#gZinc)"/><ellipse cx="${ox + 100}" cy="${oy - 142}" rx="12" ry="2.6" fill="#5f686e"/>`;
    S += `<path d="M${ox + 112} ${oy - 118} Q${ox + 130} ${oy - 148} ${ox + 148} ${oy - 118}Z" fill="#e8891a"/>`;
    for (let i = 0; i < 26; i++) {
      const t = rnd(), x = ox + 114 + t * 32, top = oy - 118 - Math.sin(t * Math.PI) * 15;
      S += `<circle cx="${r1(x)}" cy="${r1(top + rnd() * (oy - 118 - top) + 2)}" r="${r1(3 + rnd() * 1.5)}" fill="${pick(["#f5a623", "#f7c948", "#ee8f1c", "#f4b532"])}"/>`;
    }
    S += `<g transform="rotate(-8 ${ox + 30} ${oy - 140})"><rect x="${ox + 16}" y="${oy - 152}" width="30" height="17" fill="#f6efdf" stroke="#b8a98a"/><text x="${ox + 31}" y="${oy - 139.5}" text-anchor="middle" style="font-family:var(--font-paint)" font-size="11" fill="#9e1028">گلاب</text></g>`;
    // painted bed: teal with truck-art bands and bunting
    S += rect(ox - 2, oy - 121, 154, 4, "#8a5a34") + rect(ox, oy - 117, 150, 22, "#1f6f63") + rect(ox, oy - 113, 150, 3, "#f2c230") + rect(ox + 6, oy - 95, 138, 5, "#4a3220");
    for (let i = 0; i < 15; i++) S += `<path d="M${ox + i * 10} ${oy - 95} l5 -7 l5 7z" fill="${i % 2 ? "#f2c230" : "#d23a3a"}"/>`;
    for (const cx of [ox + 40, ox + 75, ox + 110]) S += `<circle cx="${cx}" cy="${oy - 105}" r="3.2" fill="#f7f1e4"/><circle cx="${cx}" cy="${oy - 105}" r="1.4" fill="#d23a3a"/>`;
    // striped canopy with a fringe of little mirrors, and garlands of roses and motia
    const C = ["#d23a3a", "#f2c230", "#1f8a5c", "#2f5fa8"];
    for (let i = 0; i < 12; i++) {
      const x = ox - 12 + i * 14.5;
      S += `<path d="M${r1(x)} ${oy - 264} h14.6 v18 a7.3 6 0 0 1 -14.6 0z" fill="${C[i % 4]}"/><circle cx="${r1(x + 7.3)}" cy="${oy - 238}" r="1.4" fill="#f4f1e8"/>`;
    }
    S += rect(ox - 14, oy - 268, 178, 5, "#7b5432") + `<path d="M${ox - 12} ${oy - 264} h174 v3 h-174z" fill="rgba(0,0,0,.18)"/>`;
    for (const gx of [ox + 8, ox + 24, ox + 126, ox + 142]) {
      const len = 9 + Math.floor(rnd() * 4);
      for (let j = 0; j < len; j++) S += `<circle cx="${r1(gx + Math.sin(j / 2) * 1.2)}" cy="${oy - 236 + j * 5.2}" r="${j % 3 === 2 ? 2.2 : 2.9}" fill="${j % 3 === 2 ? "#fbf6e8" : "#c8173a"}"/>`;
      S += `<ellipse cx="${gx}" cy="${oy - 236 + len * 5.2 + 2}" rx="2" ry="4" fill="#c9a55a"/>`;
    }
  }

  // A customer coming to the rehri for a garland.
  S += person({
    x: 1402, y: 853, h: 204, skin: "#d39a72", top: "#2f7d7a", bottom: "#ead9b8", dupatta: "#b8325a", female: true, walk: 0.5,
    extra: `<path d="M-27 -100 q-6 18 -2 34" stroke="#c8173a" stroke-width="5" stroke-dasharray="3 2" fill="none"/>`,
  });

  // everything above is the street itself; the light layers below change with the time of day
  S += LIGHT_MARK;
  /* ---------- light: sun rake, evening and night tints, glows ---------- */
  S += `<rect class="sunrake" x="-400" y="-500" width="2400" height="1500" fill="url(#gRake)" clip-path="url(#cBuilt)"/>`;
  S += `<rect class="ovW" x="-400" y="-500" width="2400" height="1500" fill="#f0904e" fill-opacity=".24" clip-path="url(#cBuilt)"/>`;
  S += `<rect class="ovN" x="-400" y="-500" width="2400" height="1500" fill="#16204a" fill-opacity=".6" clip-path="url(#cBuilt)"/>`;
  // The name in raised brass letters: a serif face with real depth (an extruded return), a soft cast
  // shadow by day and a warm halo behind the letters after dark. Above the tints, so it always reads.
  const word = (extra: string) =>
    `<text x="800" y="389" text-anchor="middle" style="font-family:var(--font-serif)" font-weight="600" font-size="54" letter-spacing="13" ${extra}>THE BOUQUETS</text>`;
  let depth = "";
  for (let k = 3; k >= 1; k--) depth += word(`fill="${k === 1 ? "#7a5521" : "#4d3310"}" transform="translate(${k * 0.7} ${k * 0.9})"`);
  S += `<g class="lightboard"><defs>` +
    `<linearGradient id="gBrass" gradientUnits="userSpaceOnUse" x1="0" y1="350" x2="0" y2="390"><stop offset="0" stop-color="#fff1c4"/><stop offset=".35" stop-color="#e3bd6c"/><stop offset=".58" stop-color="#a8762a"/><stop offset=".8" stop-color="#e9c77a"/><stop offset="1" stop-color="#b3832f"/></linearGradient>` +
    `<filter id="fLb" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="8"/></filter>` +
    `<filter id="fLs" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>` +
    `<g class="lbGlow">${word('fill="#ffd98a" filter="url(#fLb)"')}${word('fill="#ffe7b0" filter="url(#fLb)" opacity=".7"')}</g>` +
    `<g class="lbShadow">${word('fill="rgba(0,0,0,.55)" filter="url(#fLs)" transform="translate(3 5)"')}</g>` +
    depth +
    word('fill="url(#gBrass)" stroke="rgba(255,246,214,.55)" stroke-width=".5"') +
    // the small line under the name, between two fine rules
    `<g fill="#d8b66f"><rect x="640" y="403.5" width="44" height=".8"/><rect x="916" y="403.5" width="44" height=".8"/>` +
    `<text x="800" y="407" text-anchor="middle" style="font-family:var(--font-sans-family)" font-size="9" letter-spacing="5.5">FLOWERS · CAKES · GIFTS</text></g></g>`;
  // windows with a lamp on inside, lit after dark so the street looks lived in
  S += `<g class="litwin">`;
  const lit = (x: number, y: number, w: number, h: number) =>
    rect(x, y, w, h, "url(#gLitWin)") + rect(x + w / 2 - 2, y, 4, h, "rgba(60,40,20,.55)");
  for (const wx of [-230, 260]) S += lit(wx + 8, 132, 94, 164) + rect(wx + 8, 210, 94, 4, "rgba(60,40,20,.55)");
  for (const wx of [1230, 1710]) S += lit(wx + 7, 203, 86, 146);
  S += lit(718, 104, 164, 152) + `<path d="M718 104 h70 v152 q-22 -40 -14 -90 q4 -36 -56 -62z" fill="#fff2d6" opacity=".55"/><path d="M882 104 h-70 v152 q22 -40 14 -90 q-4 -36 56 -62z" fill="#fff2d6" opacity=".55"/>`;
  S += lit(1598, 588, 174, 164) + `</g>`;
  S += `<g class="glow">`;
  for (const [wx] of WIN)
    S += `<ellipse cx="${wx + 99}" cy="640" rx="150" ry="140" fill="url(#gWarm)"/><ellipse cx="${wx + 99}" cy="822" rx="150" ry="22" fill="url(#gWarm)" opacity=".7"/>`;
  S += `<ellipse cx="800" cy="640" rx="110" ry="170" fill="url(#gWarm)" opacity=".8"/><ellipse cx="800" cy="180" rx="130" ry="110" fill="url(#gWarm)" opacity=".7"/>`;
  S += `<circle cx="445" cy="508" r="80" fill="url(#gWarm)"/>`;
  // each street lamp: a halo round the lantern, a soft cone of light and a pool on the pavement
  for (const lx of LAMPS)
    S += `<path d="M${lx - 14} ${LAMP_TOP + 80} L${lx - 95} ${LAMP_BASE} H${lx + 95} L${lx + 14} ${LAMP_TOP + 80} Z" fill="url(#gCone)" opacity=".7"/>` +
      `<circle cx="${lx}" cy="${LAMP_TOP + 56}" r="120" fill="url(#gWarm)"/><ellipse cx="${lx}" cy="${LAMP_BASE - 4}" rx="130" ry="20" fill="url(#gWarm)" opacity=".85"/>`;
  for (const [x, y] of bulbs) S += `<circle cx="${x}" cy="${y}" r="16" fill="url(#gWarm)"/>`;
  S += `<ellipse cx="1685" cy="670" rx="110" ry="100" fill="url(#gWarm)" opacity=".45"/>`;
  S += `</g>`;
  const scene = S;

  /* ---------- door (its own layer so it can swing in 3D) ---------- */
  const door = `<defs>
${lg("dW", [
  [0, "#34563f"],
  [1, "#1d3125"],
])}${lg("dG", [
    [0, "#9a6a45"],
    [0.6, "#6b4630"],
    [1, "#432b1d"],
  ])}
${lg(
  "dR",
  [
    [0, "#fff", 0],
    [0.3, "#fff", 0.3],
    [0.33, "#fff", 0.05],
    [0.5, "#fff", 0.15],
    [0.54, "#fff", 0],
  ],
  1,
  1,
)}
${lg("dB", [
  [0, "#fff1c1"],
  [0.4, "#d9ad55"],
  [0.6, "#8f6424"],
  [1, "#e8c574"],
])}${rg(
    "dK",
    [
      [0, "#fff3c4"],
      [0.6, "#c9a45c"],
      [1, "#7a5a20"],
    ],
    0.35,
    0.35,
  )}
${rg("dGl", [
  [0, "#ffd690", 0.95],
  [1, "#ffb35c", 0],
])}</defs>
<rect width="104" height="268" fill="url(#dW)"/><rect x="1" y="1" width="102" height="266" fill="none" stroke="#0f1c14" stroke-width="2"/>
<path d="M12 140 V52 A40 38 0 0 1 92 52 V140 Z" fill="#162a1e"/><path d="M16 136 V54 A36 34 0 0 1 88 54 V136 Z" fill="url(#dG)"/>
<ellipse cx="52" cy="70" rx="40" ry="44" fill="url(#dGl)" opacity=".6"/>
<path d="M30 26 L38 62 M74 26 L66 62" stroke="#c9b48a" stroke-width=".8"/>
<rect x="26" y="60" width="52" height="30" rx="3" fill="#fbf6ea" stroke="#7a2433" stroke-width="1.6"/>
<text x="52" y="77" text-anchor="middle" style="font-family:var(--font-hand)" font-weight="700" font-size="15" fill="#7a2433">Open</text>
<text x="52" y="87" text-anchor="middle" style="font-family:var(--font-paint)" font-weight="700" font-size="8" fill="#7a2433">کھلا ہے</text>
<path d="M16 136 V54 A36 34 0 0 1 88 54 V136 Z" fill="url(#dR)"/>
<text x="52" y="128" text-anchor="middle" style="font-family:var(--font-script-family)" font-size="17" fill="url(#dB)">The Bouquets</text>
<rect x="34" y="148" width="36" height="7" rx="1" fill="url(#dB)"/>
<rect x="14" y="166" width="34" height="78" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="3"/><rect x="56" y="166" width="34" height="78" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="3"/>
<rect x="16" y="168" width="30" height="74" fill="none" stroke="rgba(255,255,255,.07)"/><rect x="58" y="168" width="30" height="74" fill="none" stroke="rgba(255,255,255,.07)"/>
<circle cx="93" cy="160" r="5.5" fill="url(#dK)"/><rect x="90" y="150" width="6" height="22" rx="2" fill="url(#dB)" opacity=".85"/>
<rect x="6" y="252" width="92" height="12" fill="url(#dB)" opacity=".75"/>
<rect class="ovW" width="104" height="268" fill="#f0904e" fill-opacity=".24"/><rect class="ovN" width="104" height="268" fill="#0f1534" fill-opacity=".66"/>
<g class="glow"><ellipse cx="52" cy="90" rx="44" ry="56" fill="url(#dGl)"/></g>`;

  const blade = `<defs>${lg("bG", [
    [0, "#fff1c1"],
    [0.4, "#d9ad55"],
    [0.6, "#8f6424"],
    [1, "#e8c574"],
  ])}${rg(
    "bP",
    [
      [0, "#ffd0dc"],
      [0.6, "#f08aa6"],
      [1, "#b34a6c"],
    ],
    0.4,
    0.35,
  )}</defs>
<path d="M14 0 V14 M34 0 V14" stroke="#1c1c1a" stroke-width="1.2" stroke-dasharray="2 1.2"/>
<circle cx="24" cy="38" r="23" fill="#24392d" stroke="url(#bG)" stroke-width="2.4"/><circle cx="24" cy="38" r="19" fill="none" stroke="rgba(255,255,255,.12)"/>
<path d="M24 44 V52" stroke="#5f8c42" stroke-width="1.6"/><ellipse cx="19" cy="47" rx="5" ry="2" fill="#5f8c42" transform="rotate(-30 19 47)"/><ellipse cx="29" cy="48" rx="5" ry="2" fill="#5f8c42" transform="rotate(30 29 48)"/>
<circle cx="24" cy="35" r="9" fill="url(#bP)"/><path d="M20 35 a4 4 0 1 1 6 2" stroke="rgba(90,0,30,.4)" fill="none"/>
<rect class="ovW" width="48" height="62" fill="#f0904e" fill-opacity=".24"/><rect class="ovN" width="48" height="62" fill="#0f1534" fill-opacity=".66"/>`;

  /* ---------- bougainvillea hanging in from the corner ---------- */
  let b = "";
  const branches = [
    [500, 0, 300, 120, 120, 260],
    [500, 30, 380, 200, 250, 360],
    [480, 0, 200, 40, 40, 110],
  ];
  for (const [x0, y0, cx, cy, x1, y1] of branches) {
    b += `<path d="M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}" stroke="#5a4028" stroke-width="3" fill="none"/>`;
    for (let t = 0.05; t < 1; t += 0.035) {
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
        y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
      for (let k = 0; k < 3; k++) {
        const ox = (rnd() - 0.5) * 34,
          oy = (rnd() - 0.3) * 30;
        if (rnd() < 0.55)
          b += `<ellipse cx="${r1(x + ox)}" cy="${r1(y + oy)}" rx="7" ry="3.6" fill="${pick(["#3f6b2c", "#4f7d37", "#2f5520"])}" transform="rotate(${r1(rnd() * 180)} ${r1(x + ox)} ${r1(y + oy)})"/>`;
        else {
          const c = pick(["#d61f78", "#e5509a", "#b8125f", "#f06fae"]);
          for (let j = 0; j < 3; j++)
            b += `<ellipse cx="${r1(x + ox + (j - 1) * 3.4)}" cy="${r1(y + oy + (j === 1 ? -3 : 0))}" rx="4.4" ry="3.4" fill="${c}" opacity=".95"/>`;
        }
      }
    }
  }

  return { scene, door, blade, bougain: b };
}

/** The scene as the page draws it: the unchanging stretches as cached picture files, the rest inline. */
export function sceneWithPictures(scene: string) {
  const { defs, parts, light } = splitStreet(scene);
  const b = STREET_BOX;
  return (
    defs +
    parts.map((p) => ("live" in p ? p.live : `<image href="${p.file}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}"/>`)).join("") +
    light
  );
}
