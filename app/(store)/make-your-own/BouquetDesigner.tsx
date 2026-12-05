"use client";
import { roseSpiral } from "@/components/store/Doodles";

/* Draw-your-own bouquet: pick flowers, wrap and ribbon and see it come together. No prices: the design goes into the WhatsApp brief. */

type Kind = "rose" | "tulip" | "sunflower" | "lily" | "gerbera" | "hydrangea";
type Swatch = [name: string, hex: string];

const C = {
  red: ["Red", "#b3262e"], pink: ["Pink", "#e88aa0"], white: ["White", "#f6f1e7"], peach: ["Peach", "#f4b183"],
  yellow: ["Yellow", "#f2c14e"], purple: ["Purple", "#9c7bb5"], orange: ["Orange", "#f08a3c"], blue: ["Blue", "#8fb3de"],
} satisfies Record<string, Swatch>;

export const FLOWERS: { kind: Kind; name: string; colours: Swatch[] }[] = [
  { kind: "rose", name: "Roses", colours: [C.red, C.pink, C.white, C.peach, C.yellow] },
  { kind: "tulip", name: "Tulips", colours: [C.pink, C.red, C.white, C.yellow, C.purple] },
  { kind: "sunflower", name: "Sunflowers", colours: [["Yellow", "#f5b82e"]] },
  { kind: "lily", name: "Lilies", colours: [C.white, C.pink] },
  { kind: "gerbera", name: "Gerberas", colours: [C.orange, C.pink, C.yellow, C.red] },
  { kind: "hydrangea", name: "Hydrangeas", colours: [C.blue, C.purple, C.white] },
];
export const WRAPS: Swatch[] = [["Kraft", "#c8a06a"], ["Black", "#2b2b2b"], ["Ivory", "#f4f1ea"], ["Blush", "#f1c9c6"], ["Lilac", "#cdbde2"], ["Sage", "#b7c9b0"]];
export const RIBBONS: Swatch[] = [["Red", "#b3262e"], ["Pink", "#e88aa0"], ["White", "#ffffff"], ["Gold", "#d4a843"], ["Black", "#1f1f1f"]];
export const SIZES = [["Small", 7], ["Medium", 12], ["Large", 19], ["Grand", 28]] as const;

export type Pick = { kind: Kind; colour: number };
export type Design = { picks: Pick[]; wrap: number; ribbon: number; size: number; filler: boolean };
export const EMPTY_DESIGN: Design = { picks: [], wrap: 0, ribbon: 0, size: 1, filler: true };

/** e.g. "Medium (about 12 stems): Red roses, White lilies, baby's breath. Black wrap, Gold ribbon" */
export function describe(d: Design) {
  if (!d.picks.length) return "";
  const [size, stems] = SIZES[d.size];
  const flowers = d.picks.map((p) => {
    const f = FLOWERS.find((x) => x.kind === p.kind)!;
    return f.colours.length > 1 ? `${f.colours[p.colour][0]} ${f.name.toLowerCase()}` : f.name;
  });
  if (d.filler) flowers.push("baby's breath");
  return `${size} (about ${stems} stems): ${flowers.join(", ")}. ${WRAPS[d.wrap][0]} wrap, ${RIBBONS[d.ribbon][0]} ribbon`;
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v + (amt < 0 ? v * amt : (255 - v) * amt))));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}
const r1 = (n: number) => Math.round(n * 10) / 10;

function Head({ kind, c, x, y, r }: { kind: Kind; c: string; x: number; y: number; r: number }) {
  const dark = shade(c, -0.35);
  const petals = (n: number, len: number, wid: number, fill: string, stroke: string) =>
    Array.from({ length: n }).map((_, i) => (
      <ellipse key={i} cx={x} cy={r1(y - len / 2)} rx={wid} ry={len / 2} fill={fill} stroke={stroke} strokeWidth="0.8" transform={`rotate(${(360 / n) * i} ${x} ${y})`} />
    ));
  switch (kind) {
    case "rose":
      return <g><circle cx={x} cy={y} r={r} fill={c} stroke={dark} strokeWidth="1.2" /><path d={roseSpiral(x, y, r * 0.72)} fill="none" stroke={dark} strokeWidth="1.3" strokeLinecap="round" /></g>;
    case "tulip":
      return (
        <g>
          <path d={`M${x - r} ${y - r * 0.2} Q${x - r} ${y + r} ${x} ${y + r} Q${x + r} ${y + r} ${x + r} ${y - r * 0.2} L${x + r * 0.5} ${y - r * 0.9} L${x} ${y - r * 0.3} L${x - r * 0.5} ${y - r * 0.9} Z`} fill={c} stroke={dark} strokeWidth="1.2" strokeLinejoin="round" />
          <path d={`M${x} ${y - r * 0.3} Q${x - r * 0.1} ${y + r * 0.4} ${x} ${y + r}`} stroke={dark} strokeWidth="1" fill="none" opacity=".6" />
        </g>
      );
    case "sunflower":
      return <g>{petals(14, r * 1.05, r * 0.24, c, dark)}<circle cx={x} cy={y} r={r * 0.45} fill="#6b3b16" stroke="#3f220c" strokeWidth="1" /></g>;
    case "gerbera":
      return <g>{petals(18, r * 1.05, r * 0.16, c, dark)}<circle cx={x} cy={y} r={r * 0.32} fill={c === "#f2c14e" ? "#7a4b1f" : "#3f2a14"} /></g>;
    case "lily":
      return (
        <g>
          {petals(6, r * 1.15, r * 0.3, c, dark)}
          {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={r1(x + Math.cos((a * Math.PI) / 180) * r * 0.35)} cy={r1(y + Math.sin((a * Math.PI) / 180) * r * 0.35)} r="1.6" fill="#b5541c" />)}
        </g>
      );
    case "hydrangea":
      return (
        <g>
          <circle cx={x} cy={y} r={r * 1.05} fill={shade(c, 0.2)} stroke={dark} strokeWidth="0.8" />
          {[[0, 0], [-0.5, -0.45], [0.5, -0.45], [-0.6, 0.35], [0.6, 0.35], [0, 0.65], [0, -0.75]].map(([dx, dy], i) => (
            <g key={i}>{[0, 90, 180, 270].map((a) => <circle key={a} cx={r1(x + dx * r + Math.cos((a * Math.PI) / 180) * r * 0.16)} cy={r1(y + dy * r + Math.sin((a * Math.PI) / 180) * r * 0.16)} r={r1(r * 0.16)} fill={c} stroke={dark} strokeWidth="0.5" />)}</g>
          ))}
        </g>
      );
  }
}

/** Heads on a dome, back row first so the front ones overlap. */
function spots(n: number) {
  const out: { x: number; y: number }[] = [];
  const rows = n <= 7 ? [3, 4] : n <= 12 ? [3, 4, 5] : n <= 19 ? [4, 5, 5, 5] : [5, 6, 6, 6, 5];
  let left = n;
  rows.forEach((count, ri) => {
    const k = Math.min(count, left);
    left -= k;
    const y = 86 + ri * (rows.length > 3 ? 17 : 24);
    const span = ri <= 2 ? 50 + ri * 10 : 70 - (ri - 2) * 8;
    for (let i = 0; i < k; i++) {
      const t = k === 1 ? 0.5 : i / (k - 1);
      const x = 150 + (t - 0.5) * 2 * span;
      out.push({ x: r1(x + (ri % 2 ? 5 : -5)), y: r1(y - Math.sin(t * Math.PI) * 12) });
    }
  });
  return out;
}

export function BouquetPreview({ d }: { d: Design }) {
  const wrap = WRAPS[d.wrap][1];
  const ribbon = RIBBONS[d.ribbon][1];
  const n = SIZES[d.size][1];
  const radius = n <= 7 ? 24 : n <= 12 ? 21 : n <= 19 ? 19 : 17;
  const heads = spots(n);
  const picks = d.picks.length ? d.picks : [];
  return (
    <svg viewBox="0 0 300 380" className="h-auto w-full" role="img" aria-label={picks.length ? `Your bouquet: ${describe(d)}` : "Pick flowers to see your bouquet"}>
      {/* back paper */}
      <path d="M150 262 L40 70 Q150 20 260 70 Z" fill={shade(wrap, -0.12)} stroke={shade(wrap, -0.4)} strokeWidth="1.5" strokeLinejoin="round" />
      {/* leaves */}
      {[[70, 120, -40], [230, 120, 220], [92, 170, -20], [208, 170, 200], [120, 70, -70], [180, 70, 250]].map(([x, y, a]) => (
        <ellipse key={`${x}${y}`} cx={x} cy={y} rx="26" ry="9" fill="#4b7a5c" stroke="#2f5540" strokeWidth="1" transform={`rotate(${a} ${x} ${y})`} />
      ))}
      {/* flowers */}
      {picks.length === 0 ? (
        <text x="150" y="140" textAnchor="middle" fontSize="15" fill="#7a7a72" fontFamily="var(--font-sans)">Pick flowers below</text>
      ) : (
        heads.map((h, i) => {
          const p = picks[i % picks.length];
          const f = FLOWERS.find((x) => x.kind === p.kind)!;
          return <Head key={i} kind={p.kind} c={f.colours[p.colour][1]} x={h.x} y={h.y} r={radius} />;
        })
      )}
      {d.filler && picks.length > 0 && heads.slice(0, Math.ceil(n * 0.9)).map((h, i) => (
        <g key={`f${i}`}>{[[-0.9, -0.6], [0.8, 0.4], [0.1, -1.1]].map(([dx, dy], j) => <circle key={j} cx={r1(h.x + dx * radius * 1.1)} cy={r1(h.y + dy * radius * 0.9)} r="2.6" fill="#fff" stroke="#d6d2c4" strokeWidth="0.7" />)}</g>
      ))}
      {/* front cone */}
      <path d="M150 300 L58 150 Q150 196 242 150 Z" fill={wrap} stroke={shade(wrap, -0.4)} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M150 300 L104 176 M150 300 L196 176" stroke={shade(wrap, -0.2)} strokeWidth="1" opacity=".7" />
      {/* stems */}
      <path d="M140 300 L136 360 M150 300 L150 364 M160 300 L164 360" stroke="#3f6b4f" strokeWidth="5" strokeLinecap="round" />
      {/* ribbon */}
      <path d="M120 262 Q150 274 180 262 L176 278 Q150 288 124 278 Z" fill={ribbon} stroke={shade(ribbon, -0.4)} strokeWidth="1.2" />
      <path d="M150 270 C126 248 108 262 118 278 C126 290 142 280 150 272 C158 280 174 290 182 278 C192 262 174 248 150 270 Z" fill={ribbon} stroke={shade(ribbon, -0.4)} strokeWidth="1.2" />
      <path d="M146 276 L132 316 L142 310 L148 322 Z M154 276 L168 316 L158 310 L152 322 Z" fill={ribbon} stroke={shade(ribbon, -0.4)} strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="150" cy="272" r="6" fill={shade(ribbon, -0.15)} stroke={shade(ribbon, -0.45)} strokeWidth="1" />
    </svg>
  );
}

function Dot({ hex, on, label, onClick }: { hex: string; on: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} title={label} aria-label={label} aria-pressed={on}
      className={`h-8 w-8 rounded-full ring-1 ring-forest-900/20 transition ${on ? "outline outline-2 outline-offset-2 outline-forest-900" : "hover:scale-110"}`} style={{ background: hex }} />
  );
}

export default function BouquetDesigner({ d, set }: { d: Design; set: (d: Design) => void }) {
  const has = (k: Kind) => d.picks.find((p) => p.kind === k);
  const toggle = (k: Kind) =>
    set({ ...d, picks: has(k) ? d.picks.filter((p) => p.kind !== k) : d.picks.length >= 3 ? [...d.picks.slice(1), { kind: k, colour: 0 }] : [...d.picks, { kind: k, colour: 0 }] });
  const colour = (k: Kind, colour: number) => set({ ...d, picks: d.picks.map((p) => (p.kind === k ? { ...p, colour } : p)) });

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-start">
      <div className="mx-auto w-full max-w-[280px] border border-line bg-[radial-gradient(circle_at_50%_35%,#fff_0%,#fbf6ee_70%)] p-3 md:sticky md:top-28">
        <BouquetPreview d={d} />
        <p className="pb-1 text-center font-script text-[22px] leading-none text-rose-700">{d.picks.length ? "made by you" : "your bouquet"}</p>
      </div>
      <div className="space-y-6">
        <div>
          <div className="label">Flowers <span className="font-normal text-forest-900/45">(up to 3 kinds)</span></div>
          <div className="space-y-2">
            {FLOWERS.map((f) => {
              const p = has(f.kind);
              return (
                <div key={f.kind} className={`flex flex-wrap items-center gap-3 border px-3 py-2.5 transition ${p ? "border-forest-900 bg-white" : "border-forest-900/15 bg-white/60"}`}>
                  <button type="button" onClick={() => toggle(f.kind)} aria-pressed={!!p} className="flex min-w-[120px] items-center gap-2 text-left text-[15px]">
                    <span className={`grid h-5 w-5 place-items-center rounded-[3px] border text-[12px] ${p ? "border-forest-900 bg-forest-900 text-cream-50" : "border-forest-900/30"}`}>{p ? "✓" : ""}</span>
                    {f.name}
                  </button>
                  {p && f.colours.length > 1 && (
                    <div className="flex flex-wrap gap-2">
                      {f.colours.map(([name, hex], i) => <Dot key={name} hex={hex} label={`${name} ${f.name.toLowerCase()}`} on={p.colour === i} onClick={() => colour(f.kind, i)} />)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <label className="mt-3 flex items-center gap-2 text-[14px]">
            <input type="checkbox" checked={d.filler} onChange={(e) => set({ ...d, filler: e.target.checked })} className="h-4 w-4 accent-forest-800" /> Add baby&rsquo;s breath
          </label>
        </div>
        <div>
          <div className="label">Size</div>
          <div className="flex flex-wrap gap-2">
            {SIZES.map(([name, stems], i) => (
              <button key={name} type="button" onClick={() => set({ ...d, size: i })} aria-pressed={d.size === i}
                className={`rounded-[3px] border px-4 py-2 text-[14px] ${d.size === i ? "border-forest-900 bg-forest-900 text-cream-50" : "border-forest-900/20 bg-white hover:border-forest-900/50"}`}>
                {name} <span className="opacity-60">· {stems}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <div className="label">Wrap: {WRAPS[d.wrap][0]}</div>
            <div className="flex flex-wrap gap-2">{WRAPS.map(([name, hex], i) => <Dot key={name} hex={hex} label={`${name} wrap`} on={d.wrap === i} onClick={() => set({ ...d, wrap: i })} />)}</div>
          </div>
          <div>
            <div className="label">Ribbon: {RIBBONS[d.ribbon][0]}</div>
            <div className="flex flex-wrap gap-2">{RIBBONS.map(([name, hex], i) => <Dot key={name} hex={hex} label={`${name} ribbon`} on={d.ribbon === i} onClick={() => set({ ...d, ribbon: i })} />)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
