/* The Gulberg street: The Bouquets as a modern cream-stone boutique on M.M. Alam Road, in the brand's forest green,
   gold and blush, with Lahori neighbours. Pure string building, seeded, so the server and the browser draw the same
   picture. The shop is drawn in scene units directly; the street around it is drawn in its own units inside C(),
   which maps them onto the scene (1 street unit = 1.5625 scene units). Things that move live in GulbergLife. */
import { sized } from "@/lib/format";
import { LIGHT_MARK, type Box, type Pic } from "./shopfront-art";

/** Where things are, in scene units, for the page's layout code. */
export const GULBERG = {
  box: { x: -400, y: -500, w: 2400, h: 1600 } as Box,
  bottom: 1040,
  door: { x: 735, y: 600, w: 130, h: 200 },
  blade: { x: 1186, y: 420, w: 92, h: 112 },
  origin: { x: 800, y: 700 },
  /** tree trunks, in street units; each crown (260 by 220 street units) is centred 270 units above its trunk's foot */
  trees: [160, 1330],
  /** the flag's pole top, in street units */
  flag: [1173.1, 186] as [number, number],
  /** scene units of height the view shows on wide screens (the classic street shows 900) */
  height: 1050,
};

/** Street units to scene units (see the note at the top). */
export const toScene = (x: number, y: number) => ({ x: 1.5625 * x - 449.375, y: 1.5625 * y - 281.719 });
const C = (inner: string) => `<g transform="matrix(1.5625 0 0 1.5625 -449.375 -281.719)">${inner}</g>`;

type Stop = [number, string, number?];
const F = { f950: "#111a15", f900: "#1b2a22", f800: "#24392d", f700: "#2f4a3b", f600: "#2e6148", blush3: "#e9c3c0", blush4: "#e3aaa8", gold: "#c9a96e" };

export function gulbergArt(P: Pic[]) {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const rect = (x: number, y: number, w: number, h: number, f = "#000", e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${f}" ${e}/>`;
  const lg = (id: string, stops: Stop[], x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
  const rg = (id: string, stops: Stop[], cx = 0.5, cy = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".5">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;
  const pic = (x: Pic) => sized(x.image, 400).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const bq = P.filter((p) => p.type === "BOUQUET" || p.type === "FLOWERS"), ck = P.filter((p) => p.type === "CAKE" || p.type === "BOX");

  /* ---------- gradients ---------- */
  const defs = `<defs>
${lg("qTrav", [[0, "#f1e8d8"], [1, "#d9ccb5"]])}
${lg("qBrass", [[0, "#fbe9bf"], [0.45, "#d7b063"], [0.65, "#9f7430"], [1, "#e2c27c"]])}
${lg("qIn", [[0, "#f6dcb0"], [1, "#e4b57c"]])}
${lg("qGlass", [[0, "#fff", 0.18], [0.4, "#fff", 0], [1, "#fff", 0.06]], 1, 1)}
${lg("qRefl", [[0, "#fff", 0], [0.42, "#fff", 0], [0.47, "#fff", 0.22], [0.53, "#fff", 0.05], [0.6, "#fff", 0.16], [0.64, "#fff", 0], [1, "#fff", 0]], 1, 1)}
${lg("qPanel", [[0, F.f700], [1, F.f900]])}
${lg("qWood", [[0, "#9a6a3e"], [1, "#6a4426"]])}
${lg("qZinc", [[0, "#8d949a"], [0.45, "#d6dadd"], [1, "#7d848a"]], 1, 0)}
${lg("qChalk", [[0, "#2a2f2c"], [1, "#1c201e"]])}
${lg("qPave", [[0, "#c9c1b3"], [1, "#a89f90"]])}
${lg("qAsph", [[0, "#3a3a3d"], [1, "#242426"]])}
${lg("qTower", [[0, "#8b9bb4"], [1, "#5d6a82"]])}
${lg("qLitWin", [[0, "#ffe3ae"], [1, "#f2b66a"]])}
${lg("qRake", [[0, "#fff6dc", 0.5], [0.5, "#fff6dc", 0], [1, "#fff6dc", 0]], 1, 1)}
${lg("qLeaf", [[0, "#8fae76"], [1, "#3d5c33"]], 1, 1)}
${rg("qWarm", [[0, "#ffd9a0", 0.85], [0.5, "#ffb866", 0.3], [1, "#ff9a4d", 0]])}
${rg("qPend", [[0, "#fff6e0"], [0.6, "#ffe0a8"], [1, "#f0b870"]], 0.45, 0.4)}
${rg("qPool", [[0, "#ffd9a0", 0.7], [0.5, "#ffc070", 0.22], [1, "#ffa040", 0]])}
${rg("qRosePink", [[0, "#fde3ea"], [0.6, "#f0a9bb"], [1, "#c76b84"]], 0.4, 0.35)}
${rg("qRoseRed", [[0, "#f0606e"], [0.6, "#b3142b"], [1, "#6e0a18"]], 0.4, 0.35)}
${rg("qRoseWhite", [[0, "#fff"], [0.65, "#f3ede2"], [1, "#c9bfae"]], 0.4, 0.35)}
${rg("qRosePeach", [[0, "#fff0e0"], [0.6, "#f6c9a2"], [1, "#d19a6e"]], 0.4, 0.35)}
<linearGradient id="qCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe4b0" stop-opacity=".35"/><stop offset="1" stop-color="#ffe4b0" stop-opacity="0"/></linearGradient>
<pattern id="qGeo" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="${F.f900}"/><path d="M14 2 L26 14 L14 26 L2 14Z M14 8 L20 14 L14 20 L8 14Z" fill="none" stroke="${F.gold}" stroke-width="1"/></pattern>
<filter id="qSoft4" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="qSoft10" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter>
</defs>`;

  /* ---------- flowers ---------- */
  const leaf = (x: number, y: number, len: number, ang: number, c = "url(#qLeaf)") =>
    `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang)})"><path d="M0 0 Q${r1(len * 0.5)} ${r1(-len * 0.3)} ${r1(len)} 0 Q${r1(len * 0.5)} ${r1(len * 0.3)} 0 0Z" fill="${c}"/></g>`;
  const bloom = (x: number, y: number, r: number, g: string) =>
    `<circle cx="${r1(x + r * 0.15)}" cy="${r1(y + r * 0.2)}" r="${r1(r)}" fill="#000" opacity=".22"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="url(#q${g})"/>` +
    `<path d="M${r1(x - r * 0.5)} ${r1(y)} a${r1(r * 0.5)} ${r1(r * 0.5)} 0 1 1 ${r1(r * 0.6)} ${r1(r * 0.3)}" fill="none" stroke="rgba(90,20,40,.3)" stroke-width="${r1(Math.max(0.8, r * 0.1))}"/>`;
  const ROSES = ["RosePink", "RoseWhite", "RosePink", "RoseRed", "RosePeach", "RoseWhite"];
  const cluster = (x: number, y: number, n: number, spread: number, r: number, g = ROSES) => {
    let s = "";
    for (let k = 0; k < n * 1.3; k++) s += leaf(x + (rnd() - 0.5) * spread * 1.2, y + (rnd() - 0.5) * spread, r * (1.6 + rnd()), rnd() * 360);
    for (let k = 0; k < n; k++) s += bloom(x + (rnd() - 0.5) * spread, y + (rnd() - 0.5) * spread * 0.8, r * (0.7 + rnd() * 0.5), g[(rnd() * g.length) | 0]);
    for (let k = 0; k < n; k++) s += `<circle cx="${r1(x + (rnd() - 0.5) * spread * 1.1)}" cy="${r1(y + (rnd() - 0.5) * spread)}" r="${r1(r * 0.22)}" fill="#fffaf2"/>`;
    return s;
  };
  const arrangement = (cx: number, cy: number, w: number, grads: string[]) => {
    let s = `<ellipse cx="${cx}" cy="${r1(cy + w * 0.22)}" rx="${r1(w * 0.55)}" ry="${r1(w * 0.16)}" fill="rgba(0,0,0,.2)"/>`;
    for (let k = 0; k < 16; k++) { const a = Math.PI + (k / 15) * Math.PI; s += leaf(cx + Math.cos(a) * w * 0.42, cy + Math.sin(a) * w * 0.3 + w * 0.1, w * (0.22 + rnd() * 0.12), a * 57.3 + (rnd() - 0.5) * 30); }
    const pts: [number, number][] = [];
    for (let k = 0; k < 14; k++) { const a = Math.PI + rnd() * Math.PI, rr = Math.sqrt(rnd()) * w * 0.4; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.75 + w * 0.05]); }
    pts.sort((p, q) => p[1] - q[1]);
    for (const [x, y] of pts) s += bloom(x, y, w * (0.085 + rnd() * 0.04), grads[(rnd() * grads.length) | 0]);
    for (let k = 0; k < 26; k++) { const a = Math.PI + rnd() * Math.PI, rr = w * (0.3 + rnd() * 0.2); s += `<circle cx="${r1(cx + Math.cos(a) * rr)}" cy="${r1(cy + Math.sin(a) * rr * 0.7 + w * 0.05)}" r="${r1(1.4 + rnd() * 1.4)}" fill="#fffaf2"/>`; }
    return s;
  };

  let S = defs;
  const lit: string[] = [], glow: string[] = [], signs: string[] = [];

  /* ---------- far skyline: glass plazas in the haze ---------- */
  const TOWERS = [[120, 90, 120], [330, 110, 90], [700, 150, 70], [1060, 80, 120], [1190, 140, 80], [1460, 100, 110]];
  let far = "";
  for (const [x, y, w] of TOWERS) {
    far += rect(x, y, w, 500, "url(#qTower)", 'opacity=".55"');
    for (let yy = y + 10; yy < 300; yy += 12) far += rect(x + 4, yy, w - 8, 1, "#dfe7f2", 'opacity=".25"');
    for (let k = 0; k < 10; k++) lit.push(C(rect(x + 6 + rnd() * (w - 14), y + 10 + rnd() * 160, 6, 5, "#ffd98a", 'opacity=".8"')));
  }
  S += C(far);

  /* ---------- neighbours, each with a shop on the ground floor ---------- */
  type Shop = { name: string; urdu: string; wall: string; sign: string; inside: string; kind: string; upper: string; awn?: [string, string]; neon?: string };
  const SHOPS: Shop[] = [
    { name: "LAWN & CO.", urdu: "لان", wall: "#efe7dc", sign: "#6b2f3a", inside: "#fff0dc", kind: "lawn", upper: "#e6dccd" },
    { name: "CHAI KHANA", urdu: "چائے خانہ", wall: "#2b3f36", sign: "#f0dcaa", inside: "#f3c98c", kind: "cafe", upper: "#d2c6b2", awn: ["#2b3f36", "#efe4cc"] },
    { name: "MITHAI", urdu: "مٹھائی", wall: "#7a1f2a", sign: "#f3d58a", inside: "#ffe2b0", kind: "mithai", upper: "#c9b89c" },
    { name: "TIKKA HOUSE", urdu: "تکّہ", wall: "#2a2420", sign: "#ffb347", inside: "#ffb070", kind: "tikka", upper: "#d8cdbb", neon: "#ffb347" },
  ];
  const SLOTS = [[-10, 300], [300, 582], [1018, 1300], [1300, 1610]], TOPS = [230, 250, 236, 222];
  const building = (i: number) => {
    const [x0, x1] = SLOTS[i], w = x1 - x0, sh = SHOPS[i], top = TOPS[i];
    let s = rect(x0, top, w, 700 - top, sh.upper) + rect(x0, top, w, 700 - top, "url(#qRake)", 'opacity=".25"');
    s += rect(x0 - 4, top - 10, w + 8, 12, "#2a2624", 'opacity=".85"');
    // rooftop: black water tanks and a dish, as on every Lahore roof; a flag on one
    for (const tx of [x0 + w * 0.2, x0 + w * 0.34]) s += `<rect x="${r1(tx - 14)}" y="${top - 46}" width="28" height="36" rx="4" fill="#1d1d1f"/><path d="M${r1(tx - 14)} ${top - 38} h28 M${r1(tx - 14)} ${top - 26} h28" stroke="#333" stroke-width="2"/><rect x="${r1(tx - 5)}" y="${top - 52}" width="10" height="6" fill="#1d1d1f"/>`;
    s += `<ellipse cx="${r1(x0 + w * 0.7)}" cy="${top - 26}" rx="14" ry="10" fill="#d8d8d8" transform="rotate(-30 ${r1(x0 + w * 0.7)} ${top - 26})"/><path d="M${r1(x0 + w * 0.7)} ${top - 20} v10" stroke="#999" stroke-width="2"/>`;
    if (i === 2) {
      const fx = x0 + w * 0.55;
      s += `<path d="M${r1(fx)} ${top - 10} V${top - 50}" stroke="#ccc" stroke-width="2"/>`; // the flag itself waves in its own layer
    }
    // flats above: windows (the lit ones glow after dark), balconies, an AC unit, window-box flowers
    const cols = Math.max(2, Math.round(w / 95));
    for (let fl = 0; fl < 4; fl++) {
      const y = top + 30 + fl * 92;
      if (y + 70 > 540) break;
      for (let c = 0; c < cols; c++) {
        const ww = (w / cols) * 0.5, x = x0 + (c + 0.25) * (w / cols);
        s += rect(x - 3, y - 3, ww + 6, 66, "#2a2624", 'opacity=".55"') + rect(x, y, ww, 60, "#3b4552") + rect(x, y, ww, 60, "url(#qRefl)") + rect(x - 4, y + 60, ww + 8, 4, "#d8d0c4", 'opacity=".6"');
        if (rnd() < 0.5) {
          let l = rect(x, y, ww, 60, "url(#qLitWin)") + `<path d="M${r1(x)} ${y} q${r1(ww * 0.18)} 30 0 60 h${r1(ww * 0.22)} q-${r1(ww * 0.12)} -30 0 -60z" fill="#f1dfc0" opacity=".85"/>`;
          if (rnd() < 0.35) l += `<circle cx="${r1(x + ww * 0.6)}" cy="${y + 24}" r="6" fill="#4a3426" opacity=".7"/><rect x="${r1(x + ww * 0.6 - 8)}" y="${y + 30}" width="16" height="30" fill="#4a3426" opacity=".7"/>`;
          lit.push(C(l));
        }
        if (fl === 1 && c % 2 === 0) { s += rect(x - 10, y + 44, ww + 20, 3, "#1a1a1a"); for (let k = 0; k < 7; k++) s += rect(x - 8 + (k * (ww + 16)) / 6, y + 44, 1.5, 20, "#1a1a1a"); s += rect(x - 10, y + 62, ww + 20, 2, "#1a1a1a"); }
        if (fl === 2 && c === cols - 1) s += rect(x + ww - 6, y + 40, 26, 18, "#cfcfcf") + `<circle cx="${r1(x + ww + 7)}" cy="${y + 49}" r="6" fill="none" stroke="#999"/>`;
        if (fl === 0 && c === 0) for (let k = 0; k < 14; k++) s += `<circle cx="${r1(x + rnd() * ww)}" cy="${r1(y + 56 + rnd() * 8)}" r="${r1(3 + rnd() * 3)}" fill="${k % 4 ? "#4f7a3f" : "#d6506a"}"/>`;
      }
    }
    // the shop below
    s += rect(x0, 548, w, 152, sh.wall) + rect(x0 + 14, 556, w - 28, 34, "#000", 'opacity=".25"');
    const gx = x0 + 18, gw = w - 36;
    s += rect(gx, 598, gw, 102, "#111") + rect(gx + 3, 601, gw - 6, 99, sh.inside) + rect(gx + 3, 601, gw - 6, 99, "#5a3a20", 'opacity=".22"');
    if (sh.kind === "cafe") {
      for (let k = 0; k < 3; k++) s += `<circle cx="${r1(gx + 30 + (k * (gw - 60)) / 2)}" cy="618" r="7" fill="#fff4d8"/>`;
      s += rect(gx + 3, 672, gw - 6, 28, "#5a3a22", 'opacity=".75"');
      for (let k = 0; k < 4; k++) s += `<circle cx="${r1(gx + 20 + (k * (gw - 40)) / 3)}" cy="650" r="8" fill="#2a1c14" opacity=".55"/>` + rect(gx + 12 + (k * (gw - 40)) / 3, 656, 16, 18, "#2a1c14", 'opacity=".55"');
    }
    if (sh.kind === "lawn") for (let k = 0; k < 4; k++) {
      const cx = gx + 26 + (k * (gw - 52)) / 3, c = [["#e7a1b3", "#f6e3b4"], ["#6fa8b8", "#fff4e0"], ["#f2c14e", "#c8324a"], ["#9cc59a", "#f7d7e0"]][k];
      s += `<circle cx="${r1(cx)}" cy="620" r="6" fill="#e3cdb4"/><path d="M${r1(cx - 11)} 628 h22 l5 50 h-32z" fill="${c[0]}"/>`;
      for (let d = 0; d < 6; d++) s += `<circle cx="${r1(cx - 8 + rnd() * 16)}" cy="${r1(636 + rnd() * 38)}" r="2" fill="${c[1]}"/>`;
      s += `<path d="M${r1(cx - 10)} 628 q14 10 8 48" stroke="${c[1]}" stroke-width="5" fill="none" opacity=".85"/>` + rect(cx - 1, 678, 2, 20, "#444");
    }
    if (sh.kind === "mithai") for (let row = 0; row < 2; row++) {
      const y = 636 + row * 30;
      s += rect(gx + 3, y + 14, gw - 6, 4, "#c9a24a");
      for (let k = 0; k < 6; k++) {
        const cx = gx + 20 + (k * (gw - 40)) / 5, t = (k + row) % 4;
        s += `<ellipse cx="${r1(cx)}" cy="${y + 14}" rx="15" ry="3" fill="#d9d4cc"/>`;
        for (let m = 0; m < 5; m++) {
          const mx = cx - 9 + (m % 3) * 9, my = y + 8 - ((m / 3) | 0) * 6;
          s += t === 0 ? `<circle cx="${r1(mx)}" cy="${my}" r="4" fill="#f29a2e"/>` : t === 1 ? rect(mx - 4, my - 3, 8, 6, "#f4ecd6") + rect(mx - 4, my - 3, 8, 1.5, "#cfd9d0") : t === 2 ? `<circle cx="${r1(mx)}" cy="${my}" r="4" fill="#5a2414"/>` : rect(mx - 4, my - 3, 8, 6, "#f3c6cf");
        }
      }
    }
    if (sh.kind === "tikka") {
      s += rect(gx + 3, 660, gw - 6, 40, "#3a2a20", 'opacity=".85"');
      for (let k = 0; k < 8; k++) s += `<path d="M${r1(gx + 20 + (k * (gw - 40)) / 7)} 640 v22" stroke="#aaa" stroke-width="1.5"/><ellipse cx="${r1(gx + 20 + (k * (gw - 40)) / 7)}" cy="650" rx="4" ry="8" fill="#b8541e"/>`;
      s += rect(gx + 3, 656, gw - 6, 8, "#ff7a2a", 'opacity=".7"');
    }
    s += rect(gx + 3, 601, gw - 6, 99, "url(#qRefl)");
    if (sh.awn) {
      s += `<path d="M${x0 + 8} 594 L${x1 - 8} 594 L${x1 + 4} 622 L${x0 - 4} 622Z" fill="${sh.awn[0]}"/>`;
      for (let k = x0 + 8; k < x1 - 8; k += 32) s += `<path d="M${k} 594 L${k + 16} 594 L${r1(k + 16 + (k - (x0 + x1) / 2) * 0.05)} 622 L${r1(k + (k - (x0 + x1) / 2) * 0.05)} 622Z" fill="${sh.awn[1]}" opacity=".9"/>`;
      s += rect(x0 - 4, 622, w + 8, 4, "#000", 'opacity=".3"');
    }
    s += rect(x1 - 6, top, 12, 700 - top, "#000", 'opacity=".18"');
    // the sign's lettering: lit from behind, so it sits above the evening and night tints
    const ink = sh.neon || sh.sign;
    signs.push(C(`<text x="${x0 + w / 2 - 24}" y="581" text-anchor="middle" style="font-family:var(--font-sans-family)" font-weight="500" font-size="15" letter-spacing="4" fill="${ink}"${sh.neon ? ' class="neon"' : ""}>${sh.name}</text>` +
      `<text x="${x1 - 30}" y="584" text-anchor="start" direction="rtl" style="font-family:var(--font-paint)" font-weight="700" font-size="17" fill="${ink}">${sh.urdu}</text>`));
    glow.push(C(`<path d="M${gx} 700 L${gx + gw} 700 L${gx + gw + 40} 756 L${gx - 40} 756Z" fill="${sh.neon || "#ffcf8a"}" opacity=".3"/><ellipse cx="${x0 + w / 2}" cy="650" rx="${w * 0.55}" ry="70" fill="url(#qWarm)" opacity=".8"/>` +
      (sh.neon ? `<ellipse cx="${x0 + w / 2}" cy="578" rx="${w * 0.45}" ry="26" fill="${sh.neon}" opacity=".35" filter="url(#qSoft10)"/>` : "")));
    return s;
  };
  let nb = "";
  for (let i = 0; i < 4; i++) nb += building(i);
  S += C(nb);

  /* ---------- The Bouquets ---------- */
  let shop = rect(460, 120, 680, 690, "url(#qTrav)");
  for (let y = 120; y < 810; y += 60) shop += rect(460, y, 680, 1.2, "rgba(120,100,70,.18)");
  for (let x = 460; x < 1140; x += 136) shop += rect(x, 120, 1.2, 690, "rgba(120,100,70,.12)");
  shop += rect(452, 112, 696, 10, "#cbbda5") + rect(452, 122, 696, 8, "rgba(0,0,0,.12)");
  // upstairs: three tall arched windows in forest-green steel, with flower boxes
  const upper = (x: number) => `<path d="M${x + 5} 325 V201 A55 55 0 0 1 ${x + 115} 201 V325Z"`;
  for (const x of [520, 740, 960]) {
    shop += `<path d="M${x} 330 V200 A60 60 0 0 1 ${x + 120} 200 V330Z" fill="${F.f900}"/>` + upper(x) + ` fill="#3c4650"/>` + upper(x) + ` fill="url(#qRefl)"/>`;
    shop += rect(x + 58, 146, 4, 180, F.f900) + rect(x + 5, 250, 110, 3, F.f900) + rect(x - 4, 330, 128, 6, "#cbbda5");
    lit.push(upper(x) + ` fill="url(#qLitWin)"/>` + rect(x + 58, 146, 4, 180, F.f900) + rect(x + 5, 250, 110, 3, F.f900) + `<path d="M${x + 5} 325 V201 A55 55 0 0 1 ${x + 40} 154 V325Z" fill="#f4e6cc" opacity=".7"/>`);
  }
  for (const x of [520, 740, 960]) {
    shop += rect(x - 10, 340, 140, 26, F.f800) + `<rect x="${x - 6}" y="344" width="132" height="18" fill="none" stroke="${F.gold}" stroke-width="1.2"/>` + rect(x - 10, 366, 140, 6, "rgba(0,0,0,.18)");
    for (let k = 0; k < 7; k++) shop += `<path d="M${x + k * 20} 362 q${r1((rnd() - 0.5) * 16)} ${r1(6 + rnd() * 6)} ${r1((rnd() - 0.5) * 8)} ${r1(10 + rnd() * 8)}" stroke="#4f7a3f" stroke-width="2" fill="none"/>`;
    shop += cluster(x + 60, 334, 10, 110, 7);
  }
  // a slim forest-green canopy with a gold edge
  shop += rect(500, 448, 600, 14, F.f800) + rect(500, 462, 600, 2, "url(#qBrass)");
  for (const x of [512, 1088]) shop += `<path d="M${x} 448 L${x} 428" stroke="${F.f800}" stroke-width="3"/>`;
  shop += rect(470, 464, 660, 14, "rgba(0,0,0,.16)");
  // the painted shopfront around three arches: a window, the door, a window
  shop += rect(478, 474, 644, 326, "url(#qPanel)") + `<rect x="487" y="483" width="626" height="317" fill="none" stroke="${F.gold}" stroke-width="2" opacity=".85"/>`;
  for (const [a, b] of [[672, 713], [887, 928]]) shop += rect(a, 483, b - a, 317, F.f800) + rect((a + b) / 2 - 1, 500, 2, 290, F.gold, 'opacity=".5"');
  shop += rect(478, 760, 644, 40, F.f950, 'opacity=".5"');
  const arch = (x: number, w: number) => `<path d="M${x} 800 V560 A${w / 2} ${w / 2} 0 0 1 ${x + w} 560 V800Z"`;
  for (const [x, w] of [[500, 170], [715, 170], [930, 170]]) shop += arch(x, w) + ` fill="${F.f900}"/>` + arch(x + 5, w - 10) + ` fill="url(#qIn)"/>` + arch(x + 5, w - 10) + ` fill="#6b4a2a" opacity=".2"/>` + rect(x + 5, 770, w - 10, 30, "#8a6a48", 'opacity=".35"');
  // inside: globe pendants and shelves of vases on a blush wall
  for (const x of [585, 800, 1015]) shop += `<path d="M${x} 480 V556" stroke="#2a2a2a" stroke-width="1.2"/><circle cx="${x}" cy="568" r="16" fill="url(#qPend)"/>`;
  for (const x of [505, 935]) {
    shop += rect(x, 596, 160, 60, F.blush3, 'opacity=".35"') + rect(x, 600, 160, 3, "#6a4426", 'opacity=".6"') + rect(x, 650, 160, 3, "#6a4426", 'opacity=".6"');
    for (let k = 0; k < 7; k++) { const vx = x + 14 + k * 21; shop += `<path d="M${vx - 5} 600 q-2 -14 2 -20 h6 q4 6 2 20z" fill="${[F.blush3, "#fff", F.f600, F.gold, F.blush4][k % 5]}" opacity=".7"/>`; }
  }
  // left window: a bouquet on a marble plinth; right window: a tiered cake
  shop += rect(545, 720, 80, 80, "#f1ece4") + rect(545, 720, 80, 4, "#fff") + `<path d="M571 720 h28 l-3 -30 h-22z" fill="${F.f900}"/>` + arrangement(585, 668, 104, ["RosePink", "RosePink", "RoseWhite", "RoseRed"]);
  shop += rect(975, 690, 80, 110, "#f1ece4") + rect(975, 690, 80, 4, "#fff") + `<ellipse cx="1015" cy="690" rx="40" ry="6" fill="#e7dfd3"/>`;
  shop += `<rect x="985" y="600" width="60" height="26" rx="4" fill="#fbf3ef"/><rect x="993" y="576" width="44" height="26" rx="4" fill="#fbefec"/><rect x="1001" y="556" width="28" height="22" rx="4" fill="#fdfcf9"/><rect x="985" y="626" width="60" height="4" fill="${F.gold}"/><rect x="993" y="600" width="44" height="3" fill="${F.gold}"/>` + rect(1011, 630, 8, 58, "#e7dfd3") + `<ellipse cx="1015" cy="632" rx="36" ry="5" fill="#fff"/><ellipse cx="1015" cy="688" rx="42" ry="4" fill="#fff"/>`;
  shop += cluster(1022, 560, 5, 20, 5, ["RosePink", "RoseWhite", "RosePeach"]) + cluster(992, 612, 3, 14, 4, ["RosePink", "RoseWhite"]);
  // the door's recess (the door itself is its own layer so it can swing open)
  shop += rect(735, 600, 130, 200, "#2b2118") + rect(735, 600, 130, 200, "url(#qIn)", 'opacity=".55"');
  for (const [x, w] of [[500, 170], [930, 170]]) shop += arch(x + 5, w - 10) + ` fill="url(#qGlass)"/>` + arch(x + 5, w - 10) + ` fill="url(#qRefl)"/>`;
  shop += `<path d="M720 600 V560 A80 80 0 0 1 880 560 V600Z" fill="url(#qRefl)"/>`;
  // a flower arch climbing round the door
  for (let t = 0; t <= 1; t += 1 / 26) { const a = Math.PI + t * Math.PI; shop += cluster(800 + Math.cos(a) * 100, 560 + Math.sin(a) * 100, 4, 26, 7.5); }
  for (let y = 580; y < 790; y += 22) shop += cluster(700 + (rnd() - 0.5) * 6, y, 3, 22, 7) + cluster(900 + (rnd() - 0.5) * 6, y, 3, 22, 7);
  // brass bracket for the round hanging sign (the sign swings in its own layer)
  shop += `<path d="M1140 420 H1232" stroke="${F.f900}" stroke-width="6"/><path d="M1140 440 Q1180 440 1220 422" stroke="${F.f900}" stroke-width="3" fill="none"/><circle cx="1232" cy="420" r="4" fill="${F.gold}"/>`;
  // a tiered flower stand with zinc buckets out front
  shop += `<ellipse cx="560" cy="812" rx="120" ry="10" fill="rgba(0,0,0,.25)"/>`;
  [[470, 770, 190], [490, 728, 150], [510, 686, 110]].forEach(([x, y, w], i) => {
    shop += rect(x, y, w, 10, "url(#qWood)") + rect(x + 4, y + 10, 6, 812 - y - 10, "#5a3a20") + rect(x + w - 10, y + 10, 6, 812 - y - 10, "#5a3a20");
    const n = Math.round(w / 50);
    for (let k = 0; k < n; k++) {
      const bx = x + 26 + k * ((w - 52) / Math.max(1, n - 1));
      shop += `<path d="M${r1(bx - 17)} ${y} l3 -30 h28 l3 30z" fill="url(#qZinc)"/><ellipse cx="${r1(bx)}" cy="${y - 30}" rx="14" ry="3" fill="#6d747a"/>`;
      shop += cluster(bx, y - 44, 7, 30, 6, [["RoseRed"], ["RosePink"], ["RoseWhite"], ["RosePeach"], ["RosePink", "RoseWhite"]][(i * 3 + k) % 5]);
    }
  });
  // shadows where the front meets the ground and the walls next door
  shop += rect(460, 800, 680, 12, "url(#qGeo)") + rect(455, 120, 10, 690, "rgba(0,0,0,.18)") + rect(1135, 120, 10, 690, "rgba(0,0,0,.18)");
  S += shop;

  // real photos from the shop on little easels in the windows (live: they load from the site)
  const frame = (p: Pic | undefined, x: number, y: number, w: number, h: number) =>
    p ? `<g><path d="M${x + 6} ${y + h} l-8 ${r1(h * 0.5)} M${x + w - 6} ${y + h} l8 ${r1(h * 0.5)}" stroke="#6a4426" stroke-width="2.5"/><rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" fill="${F.gold}"/><image href="${pic(p)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#qRefl)"/></g>` : "";
  S += frame(bq[0], 618, 612, 42, 56) + frame(bq[1], 512, 604, 34, 44) + frame(ck[0] ?? bq[2], 940, 622, 38, 50) + frame(ck[1], 1060, 604, 34, 44);

  // chalkboard by the door
  S += `<g transform="translate(1040 700)"><path d="M6 112 L20 0 M74 112 L60 0" stroke="#6a4426" stroke-width="5"/><rect x="14" y="6" width="52" height="74" rx="3" fill="url(#qChalk)" stroke="#8a6a44" stroke-width="3"/>` +
    `<text x="40" y="27" text-anchor="middle" style="font-family:var(--font-hand)" font-weight="700" font-size="13" fill="#fdfcf9">Fresh today</text>` +
    `<text x="40" y="44" text-anchor="middle" style="font-family:var(--font-hand)" font-weight="700" font-size="11" fill="${F.blush4}">roses · lilies</text>` +
    `<text x="40" y="58" text-anchor="middle" style="font-family:var(--font-hand)" font-weight="700" font-size="11" fill="#f5e6b3">&amp; cakes</text>` +
    `<text x="40" y="74" text-anchor="middle" style="font-family:var(--font-paint)" font-weight="700" font-size="10" fill="#fdfcf9">تازہ پھول</text></g>`;

  /* ---------- pavement, kerb and road ---------- */
  let st = rect(-100, 700, 1900, 56, "url(#qPave)");
  for (let x = -120; x < 1820; x += 46) st += `<path d="M${x} 700 L${r1(x + (x - 800) * 0.1)} 756" stroke="rgba(0,0,0,.12)" stroke-width="1"/>`;
  for (const y of [716, 734]) st += rect(-100, y, 1900, 1, "rgba(0,0,0,.1)");
  st += rect(-100, 700, 1900, 6, "rgba(0,0,0,.18)");
  st += rect(-100, 756, 1900, 8, "#dcd6ca") + rect(-100, 764, 1900, 4, "rgba(0,0,0,.45)");
  st += rect(-100, 768, 1900, 200, "url(#qAsph)");
  for (let k = 0; k < 260; k++) st += rect(-100 + rnd() * 1900, 770 + rnd() * 110, 1 + rnd() * 2, 1, "rgba(255,255,255,.08)");
  for (let x = -60; x < 1800; x += 120) st += rect(x, 814, 60, 3.5, "#e8e2d2", 'opacity=".6"');
  st += rect(-100, 770, 1900, 2.5, "#e8d07a", 'opacity=".45"');

  /* ---------- street furniture and people who stay put ---------- */
  const skin = ["#e8c3a0", "#c99a72", "#a8774f", "#f0d2b6", "#8a5a3a"];
  type Who = { coat: string; legs: string; skin: string; hair: string; dir?: number; long?: boolean; shalwar?: boolean; longHair?: boolean; hijab?: string; dupatta?: string; dupHead?: boolean; cap?: string; vest?: string; chadar?: string; bag?: string };
  const person = (x: number, base: number, h: number, o: Who) => {
    const u = h / 8, d = o.dir || 1, st2 = u * 0.2;
    let s = `<ellipse cx="${x}" cy="${base}" rx="${r1(u * 1.4)}" ry="${r1(u * 0.28)}" fill="rgba(0,0,0,.35)"/>`;
    s += `<path d="M${r1(x - u * 0.35)} ${r1(base - u * 3.9)} L${r1(x - st2)} ${r1(base - u * 0.15)} M${r1(x + u * 0.35)} ${r1(base - u * 3.9)} L${r1(x + st2)} ${r1(base - u * 0.15)}" stroke="${o.legs}" stroke-width="${r1(u * 0.62)}" stroke-linecap="round"/>`;
    s += `<ellipse cx="${r1(x - st2 + d * u * 0.2)}" cy="${r1(base - u * 0.1)}" rx="${r1(u * 0.45)}" ry="${r1(u * 0.2)}" fill="#151515"/><ellipse cx="${r1(x + st2 + d * u * 0.2)}" cy="${r1(base - u * 0.1)}" rx="${r1(u * 0.45)}" ry="${r1(u * 0.2)}" fill="#151515"/>`;
    if (o.shalwar) s += `<path d="M${r1(x - u * 0.9)} ${r1(base - u * 2.1)} L${r1(x - u * 0.7)} ${r1(base - u * 0.5)} L${r1(x + u * 0.7)} ${r1(base - u * 0.5)} L${r1(x + u * 0.9)} ${r1(base - u * 2.1)}Z" fill="${o.legs}" opacity=".9"/>`;
    const end = o.long ? base - u * 2 : base - u * 3.6, wd = o.long ? 1.15 : 0.9;
    s += `<path d="M${r1(x - u * 0.95)} ${r1(base - u * 6.5)} Q${x} ${r1(base - u * 6.9)} ${r1(x + u * 0.95)} ${r1(base - u * 6.5)} L${r1(x + u * wd)} ${r1(end)} L${r1(x - u * wd)} ${r1(end)}Z" fill="${o.coat}"/>`;
    s += `<path d="M${r1(x - u * 0.9)} ${r1(base - u * 6.3)} L${r1(x - u * 1.05)} ${r1(base - u * 3.9)} M${r1(x + u * 0.9)} ${r1(base - u * 6.3)} L${r1(x + u * 1.05)} ${r1(base - u * 3.9)}" stroke="${o.coat}" stroke-width="${r1(u * 0.45)}" stroke-linecap="round"/>`;
    s += rect(x - u * 0.22, base - u * 7.1, u * 0.44, u * 0.5, o.skin) + `<ellipse cx="${x}" cy="${r1(base - u * 7.5)}" rx="${r1(u * 0.5)}" ry="${r1(u * 0.6)}" fill="${o.skin}"/>`;
    s += o.longHair
      ? `<path d="M${r1(x - u * 0.56)} ${r1(base - u * 7.5)} Q${r1(x - u * 0.6)} ${r1(base - u * 8.25)} ${x} ${r1(base - u * 8.2)} Q${r1(x + u * 0.6)} ${r1(base - u * 8.25)} ${r1(x + u * 0.56)} ${r1(base - u * 7.5)} L${r1(x + u * 0.6)} ${r1(base - u * 6.5)} L${r1(x - u * 0.6)} ${r1(base - u * 6.5)}Z" fill="${o.hair}"/>`
      : `<path d="M${r1(x - u * 0.52)} ${r1(base - u * 7.5)} Q${r1(x - u * 0.5)} ${r1(base - u * 8.2)} ${x} ${r1(base - u * 8.15)} Q${r1(x + u * 0.5)} ${r1(base - u * 8.2)} ${r1(x + u * 0.52)} ${r1(base - u * 7.5)} Q${x} ${r1(base - u * 7.85)} ${r1(x - u * 0.52)} ${r1(base - u * 7.5)}Z" fill="${o.hair}"/>`;
    const hood = (c: string) => `<path d="M${r1(x - u * 0.62)} ${r1(base - u * 7.3)} Q${r1(x - u * 0.62)} ${r1(base - u * 8.3)} ${x} ${r1(base - u * 8.28)} Q${r1(x + u * 0.62)} ${r1(base - u * 8.3)} ${r1(x + u * 0.62)} ${r1(base - u * 7.3)} L${r1(x + u * 0.8)} ${r1(base - u * 6.3)} L${r1(x - u * 0.8)} ${r1(base - u * 6.3)}Z" fill="${c}"/><ellipse cx="${r1(x + d * u * 0.1)}" cy="${r1(base - u * 7.45)}" rx="${r1(u * 0.36)}" ry="${r1(u * 0.46)}" fill="${o.skin}"/>`;
    if (o.hijab) s += hood(o.hijab);
    if (o.dupatta) s += `<path d="M${r1(x - u * 0.9)} ${r1(base - u * 6.5)} Q${x} ${r1(base - u * 5.6)} ${r1(x + u * 0.95)} ${r1(base - u * 6.5)} L${r1(x + d * u * 1.05)} ${r1(base - u * 3.2)} L${r1(x + d * u * 0.7)} ${r1(base - u * 3.1)} L${r1(x + d * u * 0.6)} ${r1(base - u * 5.9)} Q${x} ${r1(base - u * 5.2)} ${r1(x - u * 0.9)} ${r1(base - u * 6.1)}Z" fill="${o.dupatta}" opacity=".92"/>` + (o.dupHead ? hood(o.dupatta) : "");
    if (o.chadar) s += `<path d="M${r1(x - u * 1.05)} ${r1(base - u * 6.5)} Q${x} ${r1(base - u * 7)} ${r1(x + u * 1.05)} ${r1(base - u * 6.5)} L${r1(x + u * 1.2)} ${r1(base - u * 4.6)} Q${x} ${r1(base - u * 4)} ${r1(x - u * 1.2)} ${r1(base - u * 4.6)}Z" fill="${o.chadar}"/>`;
    if (o.vest) s += `<path d="M${r1(x - u * 0.85)} ${r1(base - u * 6.5)} L${r1(x - u * 0.2)} ${r1(base - u * 6.5)} L${r1(x - u * 0.1)} ${r1(base - u * 4.6)} L${r1(x - u * 0.9)} ${r1(base - u * 4.6)}Z M${r1(x + u * 0.85)} ${r1(base - u * 6.5)} L${r1(x + u * 0.2)} ${r1(base - u * 6.5)} L${r1(x + u * 0.1)} ${r1(base - u * 4.6)} L${r1(x + u * 0.9)} ${r1(base - u * 4.6)}Z" fill="${o.vest}"/>`;
    if (o.cap) s += `<path d="M${r1(x - u * 0.55)} ${r1(base - u * 7.8)} h${r1(u * 1.1)} v-${r1(u * 0.45)} q-${r1(u * 0.55)} -${r1(u * 0.25)} -${r1(u * 1.1)} 0z" fill="${o.cap}"/><path d="M${r1(x + d * u * 0.2)} ${r1(base - u * 7.8)} h${r1(d * u * 0.6)}" stroke="#111" stroke-width="${r1(u * 0.18)}"/>`;
    if (o.bag) s += rect(x + d * u * 1.05 - u * 0.5, base - u * 3.9, u, u * 1.1, o.bag, 'rx="2"');
    return s;
  };

  // the electric pole, its transformer and the tangle of wires, with the road sign
  const px = 268;
  st += rect(px - 5, 330, 10, 424, "#3a3836") + rect(px - 40, 350, 80, 5, "#3a3836") + rect(px - 30, 380, 60, 4, "#3a3836") + `<rect x="${px + 6}" y="420" width="30" height="44" rx="4" fill="#5a5f62"/><rect x="${px + 10}" y="414" width="6" height="8" fill="#5a5f62"/><rect x="${px + 26}" y="414" width="6" height="8" fill="#5a5f62"/>`;
  for (const [dy, sag, a, b] of [[350, 40, -40, 560], [352, 60, 40, 580], [380, 30, -30, 470], [383, 70, 30, 600], [350, 50, -40, -100], [382, 40, -30, -100]])
    st += `<path d="M${px + a} ${dy} Q${(px + a + b) / 2} ${dy + sag} ${b} ${dy + (b > px ? 50 : 10)}" stroke="#151515" stroke-width="1.5" fill="none" opacity=".85"/>`;
  st += `<path d="M${px - 30} 380 q20 60 -6 130" stroke="#151515" stroke-width="1.4" fill="none"/>`;
  // street lamps (their light is in the light layer)
  const LAMPS = [455, 1025];
  const TREES = GULBERG.trees;
  for (const x of LAMPS) st += rect(x - 4, 470, 8, 284, "#1b1b1b") + rect(x - 7, 748, 14, 8, "#1b1b1b") + `<path d="M${x} 474 q0 -22 30 -22 h12" stroke="#1b1b1b" stroke-width="5" fill="none"/>` + rect(x + 32, 448, 22, 8, "#1b1b1b") + rect(x + 34, 456, 18, 4, "#fff6dc");
  // tree trunks (the leaves sway in their own layer)
  for (const x of TREES) st += `<ellipse cx="${x}" cy="752" rx="34" ry="5" fill="rgba(0,0,0,.3)"/>` + rect(x - 24, 746, 48, 8, "#3a3632") + `<path d="M${x - 4} 750 L${x - 3} 560 Q${x - 20} 520 ${x - 40} 500 M${x} 600 Q${x + 20} 540 ${x + 44} 510" stroke="#3c2e24" stroke-width="8" fill="none"/>`;
  // chai tables outside the chai khana
  for (const tx of [360, 420]) st += `<ellipse cx="${tx}" cy="748" rx="24" ry="3.5" fill="rgba(0,0,0,.3)"/>` + rect(tx - 18, 716, 36, 4, "#1a1a1a") + rect(tx - 1.5, 720, 3, 26, "#1a1a1a") + `<path d="M${tx - 9} 708 h8 l-1 8 h-6z M${tx + 3} 709 h7 l-1 7 h-5z" fill="#b5322f" opacity=".9"/>`;
  // the Bouquets delivery bike
  {
    const bx = 540, bb = 752;
    st += `<ellipse cx="${bx}" cy="${bb}" rx="66" ry="6" fill="rgba(0,0,0,.35)"/>`;
    for (const wx of [bx - 38, bx + 40]) st += `<circle cx="${wx}" cy="${bb - 17}" r="17" fill="#151515"/><circle cx="${wx}" cy="${bb - 17}" r="11" fill="#2a2a2a"/><circle cx="${wx}" cy="${bb - 17}" r="5" fill="#9a9a9a"/>`;
    st += `<path d="M${bx - 38} ${bb - 17} L${bx - 10} ${bb - 26} L${bx + 14} ${bb - 26}" stroke="#2a2a2a" stroke-width="5" fill="none"/><rect x="${bx - 14}" y="${bb - 34}" width="26" height="18" rx="3" fill="#3a3a3a"/><path d="M${bx - 20} ${bb - 30} q20 -26 46 -12 l8 14 h-54z" fill="${F.f800}"/><path d="M${bx - 12} ${bb - 40} q16 -8 30 0" stroke="${F.gold}" stroke-width="1.5" fill="none"/>`;
    st += `<rect x="${bx - 44}" y="${bb - 46}" width="36" height="8" rx="3" fill="#151515"/><path d="M${bx + 26} ${bb - 44} L${bx + 40} ${bb - 17}" stroke="#666" stroke-width="3.5"/><path d="M${bx + 22} ${bb - 50} h14" stroke="#151515" stroke-width="4" stroke-linecap="round"/>`;
    st += `<path d="M${bx - 70} ${bb - 46} h38 M${bx - 56} ${bb - 46} l18 29" stroke="#333" stroke-width="3"/><rect x="${bx - 78}" y="${bb - 90}" width="50" height="44" rx="4" fill="${F.f800}" stroke="${F.gold}" stroke-width="1.6"/><rect x="${bx - 74}" y="${bb - 86}" width="42" height="36" rx="2" fill="none" stroke="${F.gold}" stroke-width=".6" opacity=".6"/>`;
  }
  // the phool wala's rehri and the phool wala
  {
    const rx = 1170, rb = 750;
    st += `<ellipse cx="${rx}" cy="${rb}" rx="80" ry="7" fill="rgba(0,0,0,.3)"/>`;
    st += person(1232, 749, 100, { coat: "#e9e4d8", legs: "#e9e4d8", skin: skin[2], hair: "#1a1a1a", dir: -1, long: true, shalwar: true, vest: "#5a4030" });
    st += `<rect x="${rx - 70}" y="${rb - 52}" width="130" height="14" fill="#8a5a32"/><rect x="${rx - 70}" y="${rb - 40}" width="130" height="5" fill="#5a3a20"/><circle cx="${rx - 44}" cy="${rb - 16}" r="15" fill="none" stroke="#2a2a2a" stroke-width="5"/><circle cx="${rx + 34}" cy="${rb - 16}" r="15" fill="none" stroke="#2a2a2a" stroke-width="5"/><path d="M${rx + 60} ${rb - 48} l26 -10" stroke="#5a3a20" stroke-width="4"/>`;
    for (let b = 0; b < 3; b++) {
      const bx = rx - 46 + b * 42;
      st += `<path d="M${bx - 18} ${rb - 52} h36 l-4 -16 h-28z" fill="#b08040"/>`;
      for (let k = 0; k < 14; k++) st += `<circle cx="${r1(bx - 14 + rnd() * 28)}" cy="${r1(rb - 74 + rnd() * 10)}" r="${r1(3.5 + rnd() * 2.5)}" fill="${[["#c8243a", "#e0485a"], ["#fff8ea", "#f6e7c8"], ["#f29a2e", "#f4c430"]][b][k % 2]}"/>`;
    }
    for (let g = 0; g < 4; g++) st += `<path d="M${rx - 60 + g * 30} ${rb - 88} q8 24 0 44" stroke="#fffdf4" stroke-width="3.5" stroke-dasharray="3 1.5" fill="none"/>`;
    st += rect(rx - 62, rb - 92, 124, 3, "#5a3a20") + rect(rx - 60, rb - 110, 2, 20, "#5a3a20") + rect(rx + 58, rb - 110, 2, 20, "#5a3a20") + `<circle cx="${rx + 60}" cy="${rb - 112}" r="3" fill="#fff6dc"/>`;
    glow.push(C(`<circle cx="${rx + 60}" cy="${rb - 112}" r="30" fill="url(#qPool)"/>`));
  }
  // the chowkidar by the door with his stool, and a customer looking at the cake window
  st += `<g><rect x="1030" y="722" width="22" height="4" fill="#4a3a2a"/><path d="M1032 726 l-2 24 M1050 726 l2 24" stroke="#4a3a2a" stroke-width="2.5"/></g>`;
  st += person(1062, 750, 106, { coat: "#3d4a5c", legs: "#3d4a5c", skin: skin[4], hair: "#0e0e0e", dir: -1, cap: "#2a3240" });
  st += person(905, 742, 98, { coat: "#1a1a1c", legs: "#1a1a1c", skin: skin[1], hair: "#111", hijab: "#1a1a1c", long: true, dir: 1, bag: "#c9a96e" });
  st += person(392, 746, 102, { coat: "#f2f0ea", legs: "#f2f0ea", skin: skin[2], hair: "#111", long: true, shalwar: true, vest: "#2a2f3a", dir: 1 });
  S += C(st);

  // the road sign's lettering (live, in the site's fonts)
  S += C(`<g transform="translate(${px + 12} 470)"><rect width="152" height="40" rx="3" fill="#0f6a3a" stroke="#f4f4f4" stroke-width="2"/>` +
    `<text x="76" y="17" text-anchor="middle" style="font-family:var(--font-sans-family)" font-weight="500" font-size="11" letter-spacing="1.5" fill="#fff">M.M. ALAM ROAD</text>` +
    `<text x="76" y="33" text-anchor="middle" style="font-family:var(--font-paint)" font-weight="700" font-size="11" fill="#fff">ایم ایم عالم روڈ · گلبرگ</text></g>`);
  S += C(`<g><text x="487" y="681" text-anchor="middle" style="font-family:var(--font-sans-family)" font-weight="500" font-size="6" letter-spacing="1.2" fill="${F.gold}">THE</text><text x="487" y="691" text-anchor="middle" style="font-family:var(--font-sans-family)" font-weight="500" font-size="6" letter-spacing="1" fill="${F.gold}">BOUQUETS</text></g>`);

  /* ---------- light: sun, evening and night tints, weather, glows ---------- */
  S += LIGHT_MARK;
  // the tints cover only what is built, so the sky behind keeps its own colour
  // (a clip path can't hold a transformed group, so each shape carries the street-to-scene matrix itself; lit shop
  // windows are cut out as holes, so the shops still glow from inside after dark)
  const M = 'transform="matrix(1.5625 0 0 1.5625 -449.375 -281.719)"';
  const box = (x: number, y: number, w: number, h: number) => `M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}Z`;
  const nbPath = SLOTS.map(([a, b], i) => box(a - 6, TOPS[i] - 56, b - a + 12, 700 - TOPS[i] + 56) + box(a + 21, 601, b - a - 42, 99)).join("");
  const arches = [[505, 160], [930 + 5, 160]].map(([x, w]) => `M${x} 800V560A${w / 2} ${w / 2} 0 0 0 ${x + w} 560V800Z`).join("");
  S += `<defs><clipPath id="qBuilt"><path d="${nbPath}" clip-rule="evenodd" ${M}/>` +
    TOWERS.map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="900" ${M}/>`).join("") +
    `<rect x="-400" y="690" width="2400" height="400" ${M}/><rect x="262" y="326" width="14" height="430" ${M}/>` +
    `<path d="${box(452, 110, 696, 702)}${arches}" clip-rule="evenodd"/><rect x="452" y="812" width="696" height="400"/></clipPath></defs>`;
  const tint = (cls: string, fill: string) => `<rect class="${cls}" x="-1200" y="-600" width="3600" height="1800" ${fill} clip-path="url(#qBuilt)"/>`;
  S += tint("sunrake", 'fill="url(#qRake)"') + tint("ovW", 'fill="#f0904e" fill-opacity=".22"') + tint("ovN", 'fill="#16204a" fill-opacity=".58"') + tint("ovC", 'fill="#5a6470" fill-opacity=".3"');
  // the name in raised brass letters, above the tints so it always reads
  const word = (extra: string) => `<text x="800" y="412" text-anchor="middle" style="font-family:var(--font-sans-family)" font-weight="500" font-size="46" letter-spacing="20" ${extra}>THE BOUQUETS</text>`;
  let depth = "";
  for (let k = 3; k >= 1; k--) depth += word(`fill="${k === 1 ? "#7a5521" : "#4d3310"}" transform="translate(${k * 0.7} ${k * 0.9})"`);
  S += `<g class="lightboard"><defs><linearGradient id="qBr2" gradientUnits="userSpaceOnUse" x1="0" y1="378" x2="0" y2="412"><stop offset="0" stop-color="#fff1c4"/><stop offset=".35" stop-color="#e3bd6c"/><stop offset=".58" stop-color="#a8762a"/><stop offset=".8" stop-color="#e9c77a"/><stop offset="1" stop-color="#b3832f"/></linearGradient>` +
    `<filter id="qLb" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="8"/></filter><filter id="qLs" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>` +
    `<g class="lbGlow">${word('fill="#ffd98a" filter="url(#qLb)"')}</g><g class="lbShadow">${word('fill="rgba(0,0,0,.5)" filter="url(#qLs)" transform="translate(3 5)"')}</g>` +
    depth + word('fill="url(#qBr2)" stroke="rgba(255,246,214,.5)" stroke-width=".4"') + `</g>`;
  S += signs.join("");
  S += `<g class="litwin">${lit.join("")}</g>`;
  // shop windows, lamps and the light they throw
  let g = "";
  for (const x of [585, 800, 1015]) g += `<circle cx="${x}" cy="572" r="46" fill="url(#qWarm)" opacity=".55"/><path d="M${x - 80} 812 L${x + 80} 812 L${x + 140 + (x - 800) * 0.4} 1000 L${x - 140 + (x - 800) * 0.4} 1000Z" fill="#ffcf8a" opacity=".16" filter="url(#qSoft10)"/>`;
  g += `<ellipse cx="800" cy="480" rx="330" ry="60" fill="url(#qWarm)" opacity=".5"/>`;
  for (const x of [630, 850, 1070]) g += `<ellipse cx="${x}" cy="262" rx="80" ry="100" fill="url(#qWarm)" opacity=".5"/>`;
  g += `<circle cx="1232" cy="478" r="70" fill="url(#qWarm)" opacity=".6"/>`;
  g += C(LAMPS.map((x) => `<path d="M${x + 34} 460 L${x - 40} 756 L${x + 130} 756 L${x + 52} 460Z" fill="url(#qCone)" filter="url(#qSoft4)"/><circle cx="${x + 43}" cy="460" r="46" fill="url(#qPool)"/><ellipse cx="${x + 43}" cy="752" rx="120" ry="18" fill="url(#qPool)" opacity=".9"/>`).join(""));
  S += `<g class="glow">${g}${glow.join("")}</g>`;
  // the wet road: reflections of every light, strong in the rain and faint on a dry night
  let wet = "";
  for (const x of [585, 800, 1015]) wet += rect(x - 50, 918, 100, 120, "#ffd9a0", 'opacity=".28" filter="url(#qSoft10)"');
  wet += C(LAMPS.map((x) => rect(x + 30, 772, 26, 120, "#ffe0a8", 'opacity=".4" filter="url(#qSoft4)"')).join("") + [[160, "#ffcf8a"], [441, "#ffcf8a"], [1159, "#ffcf8a"], [1455, "#ffb347"]].map(([x, c]) => rect(Number(x) - 40, 772, 80, 110, String(c), 'opacity=".22" filter="url(#qSoft10)"')).join(""));
  for (let k = 0; k < 7; k++) { const x = 120 + k * 230 + rnd() * 60, y = 950 + rnd() * 70; wet += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(50 + rnd() * 40)}" ry="${r1(5 + rnd() * 4)}" fill="#9fb0c4" opacity=".22"/>`; }
  S += `<g class="wet">${wet}</g>`;
  const scene = S;

  /* ---------- the door: glass in forest-green steel, a long brass pull ---------- */
  const door = `<defs>${lg("qdF", [[0, F.f700], [1, F.f900]])}${lg("qdB", [[0, "#fff1c1"], [0.4, "#d9ad55"], [0.6, "#8f6424"], [1, "#e8c574"]])}${lg("qdG", [[0, "#f6dcb0"], [1, "#d9a86a"]])}${lg("qdR", [[0, "#fff", 0], [0.42, "#fff", 0], [0.47, "#fff", 0.24], [0.53, "#fff", 0.05], [0.6, "#fff", 0.16], [0.64, "#fff", 0], [1, "#fff", 0]], 1, 1)}</defs>` +
    `<rect width="130" height="200" fill="url(#qdF)"/><rect x="10" y="10" width="110" height="180" fill="url(#qdG)"/><rect x="10" y="10" width="110" height="180" fill="#2b2118" opacity=".3"/>` +
    `<rect x="10" y="10" width="110" height="180" fill="url(#qdR)"/><rect x="10" y="10" width="110" height="180" fill="none" stroke="${F.gold}" stroke-width="1.2" opacity=".8"/>` +
    `<rect x="100" y="60" width="5" height="90" rx="2" fill="url(#qdB)"/><rect x="97" y="62" width="8" height="4" fill="url(#qdB)"/><rect x="97" y="144" width="8" height="4" fill="url(#qdB)"/>` +
    `<path d="M51 28 L65 16 L79 28" stroke="${F.gold}" stroke-width="1.5" fill="none"/><rect x="37" y="28" width="56" height="22" rx="3" fill="${F.f900}" stroke="${F.gold}" stroke-width="1.5"/>` +
    `<text x="65" y="44" text-anchor="middle" style="font-family:var(--font-sans-family)" font-weight="500" font-size="11" letter-spacing="3" fill="${F.gold}">OPEN</text>` +
    `<text x="65" y="120" text-anchor="middle" style="font-family:var(--font-script-family)" font-size="16" fill="url(#qdB)">The Bouquets</text>` +
    `<rect class="ovW" width="130" height="200" fill="#f0904e" fill-opacity=".22"/><rect class="ovN" width="130" height="200" fill="#16204a" fill-opacity=".45"/>`;

  /* ---------- the round hanging sign with the TB monogram ---------- */
  const blade = `<defs>${lg("qbG", [[0, "#fff1c1"], [0.4, "#d9ad55"], [0.6, "#8f6424"], [1, "#e8c574"]])}</defs>` +
    `<path d="M20 0 V14 M72 0 V14" stroke="${F.gold}" stroke-width="2"/><circle cx="46" cy="60" r="44" fill="${F.f800}" stroke="url(#qbG)" stroke-width="4"/><circle cx="46" cy="60" r="36" fill="none" stroke="${F.gold}" stroke-width="1" opacity=".7"/>` +
    `<text x="46" y="74" text-anchor="middle" style="font-family:var(--font-serif)" font-weight="600" font-size="38" fill="url(#qbG)">TB</text>` +
    `<path d="M28 84 q8 -6 14 0 q-8 5 -14 0z M64 84 q-8 -6 -14 0 q8 5 14 0z" fill="${F.gold}"/>` +
    `<circle class="ovN" cx="46" cy="60" r="46" fill="#16204a" fill-opacity=".35"/>`;

  /* ---------- tree crowns, for the swaying layer (viewBox 0 0 260 220 each) ---------- */
  const crown = (lightSide: number) => {
    let s = "";
    for (let k = 0; k < 190; k++) {
      const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * 100, lx = 130 + Math.cos(a) * rr * 1.15, ly = 112 + Math.sin(a) * rr * 0.82;
      const lit2 = (lx - 130) * lightSide > 0 && ly < 130;
      s += `<circle cx="${r1(lx)}" cy="${r1(ly)}" r="${r1(5 + rnd() * 7)}" fill="${lit2 ? pick2(["#6f8a4a", "#8aa25a"]) : pick2(["#2e4228", "#3d5530", "#4a6638"])}" opacity=".94"/>`;
    }
    return s;
  };
  const pick2 = <T,>(a: T[]) => a[(rnd() * a.length) | 0];
  const trees = [crown(1), crown(1)];

  return { scene, door, blade, trees };
}
