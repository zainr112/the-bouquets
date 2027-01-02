import { roseSpiral } from "./Doodles";

const BLOOMS: { x: number; y: number; r: number; fill: string; edge: string; delay: number }[] = [
  { x: 60, y: 30, r: 10, fill: "#f6e4a8", edge: "#c9a24f", delay: 0.45 },
  { x: 40, y: 46, r: 13, fill: "#f3d3cf", edge: "#c98482", delay: 0.15 },
  { x: 80, y: 46, r: 13, fill: "#f3d3cf", edge: "#c98482", delay: 0.3 },
  { x: 60, y: 54, r: 15, fill: "#c4545b", edge: "#8e2f36", delay: 0 },
];

/** A small hand-drawn bouquet whose blooms open one by one, then sway. */
export function BouquetMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 150" className={`tb-sway ${className}`} aria-hidden>
      {/* leaves */}
      {[[28, 62, -35], [92, 62, 35], [46, 70, -15], [74, 70, 15]].map(([x, y, r]) => (
        <ellipse key={`${x}`} cx={x} cy={y} rx="6" ry="15" fill="#7fa58a" stroke="#4b7a5c" strokeWidth="1.2" transform={`rotate(${r} ${x} ${y})`} />
      ))}
      {/* blooms */}
      {BLOOMS.map((b, i) => (
        <g key={i} className="tb-bloom" style={{ animationDelay: `${b.delay}s` }}>
          <circle cx={b.x} cy={b.y} r={b.r} fill={b.fill} stroke={b.edge} strokeWidth="1.3" />
          <path d={roseSpiral(b.x, b.y, b.r * 0.72)} fill="none" stroke={b.edge} strokeWidth="1.2" strokeLinecap="round" />
        </g>
      ))}
      {[[24, 40], [96, 40], [50, 20], [72, 18]].map(([x, y], i) => (
        <circle key={i} className="tb-bloom" style={{ animationDelay: `${0.55 + i * 0.08}s` }} cx={x} cy={y} r="2.6" fill="#fdfcf9" stroke="#cfc6b4" />
      ))}
      {/* paper wrap */}
      <path d="M22 66 L98 66 L66 140 Q60 147 54 140 Z" fill="#fbefec" stroke="#1b2a22" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M22 66 Q40 76 60 70 Q80 76 98 66" fill="none" stroke="#1b2a22" strokeWidth="1.2" />
      <path d="M40 74 L58 136" stroke="#1b2a22" strokeOpacity="0.35" strokeWidth="1" />
      {/* bow */}
      <g transform="translate(60 100)" fill="#9b4a4f" stroke="#6f2f34" strokeWidth="1">
        <path d="M0 0 C-10 -9 -20 -4 -16 3 C-13 8 -5 4 0 0 Z" />
        <path d="M0 0 C10 -9 20 -4 16 3 C13 8 5 4 0 0 Z" />
        <path d="M-1 1 L-8 20 L-4 19 L0 2 M1 1 L8 20 L4 19 L0 2" />
        <circle r="2.6" />
      </g>
    </svg>
  );
}

/** Shown while a store page loads. It stays hidden for the first half second, so a quick load never flashes it. */
export default function BouquetLoader({ label = "Wrapping your page" }: { label?: string }) {
  return (
    <div className="tb-loader flex min-h-[60vh] flex-col items-center justify-center gap-3 py-20" role="status" aria-live="polite">
      <BouquetMark className="h-36 w-28" />
      <p className="font-script text-[28px] leading-none text-rose-700">
        {label}<span className="tb-dots" aria-hidden><span>.</span><span>.</span><span>.</span></span>
      </p>
    </div>
  );
}
