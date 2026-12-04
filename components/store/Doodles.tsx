/* One-line drawings in the style of The Bouquets' cards. Stroke follows the text colour. */
type P = { className?: string };

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** A hand-drawn rose: a loose spiral. */
function rose(cx: number, cy: number, r: number, turns = 2.6) {
  const pts: string[] = [];
  const max = turns * Math.PI * 2;
  for (let i = 0; i <= 70; i++) {
    const t = (i / 70) * max;
    const rad = (r * t) / max;
    pts.push(`${(cx + rad * Math.cos(t)).toFixed(1)} ${(cy + rad * Math.sin(t) * 0.88).toFixed(1)}`);
  }
  return "M" + pts.join(" L");
}

function leaf(x: number, y: number, angle: number, len = 18) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={`M0 0 Q${len / 2} ${-len / 3} ${len} 0 Q${len / 2} ${len / 3} 0 0`} />
      <path d={`M2 0 L${len - 3} 0`} strokeWidth={1} />
    </g>
  );
}

function bow(x: number, y: number, s = 1) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 C-10 -9 -20 -4 -16 3 C-13 8 -5 4 0 0 Z" />
      <path d="M0 0 C10 -9 20 -4 16 3 C13 8 5 4 0 0 Z" />
      <path d="M0 0 C-3 8 -7 16 -10 22 M0 0 C3 8 7 16 10 22" />
      <circle cx="0" cy="0" r="1.8" fill="currentColor" />
    </g>
  );
}

export function BouquetDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 200 240" className={className} aria-hidden {...line}>
      {/* fanned wrapping behind */}
      <path d="M52 122 Q36 80 64 56 Q72 90 80 112" />
      <path d="M148 122 Q164 80 136 56 Q128 90 120 112" />
      <path d="M80 106 Q82 44 100 34 Q118 44 120 106" />
      {/* stems of leaves */}
      {leaf(70, 112, -150, 20)}
      {leaf(130, 112, -30, 20)}
      {leaf(96, 86, -100, 16)}
      {/* roses */}
      <path d={rose(84, 104, 12)} />
      <path d={rose(116, 102, 12)} />
      <path d={rose(100, 88, 11)} />
      <path d={rose(100, 116, 10)} />
      {/* baby's breath */}
      {[[72, 94], [128, 90], [66, 104], [134, 108], [88, 80], [112, 78]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" />)}
      {/* front wrap */}
      <path d="M56 120 Q100 142 144 120 L106 220 Q100 226 94 220 Z" />
      <path d="M70 128 L98 214" strokeWidth={1} />
      {bow(100, 172, 1.15)}
      {/* tag */}
      <path d="M112 182 L124 196" strokeWidth={1} />
      <path d="M118 194 l12 -4 l7 18 l-12 4 z" />
    </svg>
  );
}

export function CakeDoodle({ className }: P) {
  const scallops = (y: number, x0: number, x1: number, n: number) => {
    const w = (x1 - x0) / n;
    let d = `M${x0} ${y}`;
    for (let i = 0; i < n; i++) d += ` q${w / 2} ${-w * 0.7} ${w} 0`;
    return d;
  };
  return (
    <svg viewBox="0 0 200 240" className={className} aria-hidden {...line}>
      <path d="M28 206 Q100 228 172 206" />
      <ellipse cx="100" cy="204" rx="74" ry="10" />
      <path d="M46 150 L46 196 Q100 212 154 196 L154 150" />
      <ellipse cx="100" cy="150" rx="54" ry="10" />
      <path d={scallops(150, 46, 154, 9)} />
      <path d={scallops(197, 48, 152, 9)} strokeWidth={1.2} />
      <path d="M70 108 L70 146 M130 108 L130 146" />
      <ellipse cx="100" cy="108" rx="30" ry="7" />
      <path d={scallops(108, 70, 130, 5)} />
      <path d="M97 78 L97 102 L103 102 L103 78 Z" />
      <path d="M100 62 q7 9 0 15 q-7 -6 0 -15" />
      {bow(46, 166, 0.7)}
      {bow(154, 166, 0.7)}
      <path d="M78 174 q22 10 44 0" strokeWidth={1.2} />
    </svg>
  );
}

export function BasketDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 200 240" className={className} aria-hidden {...line}>
      <path d="M50 120 Q50 40 100 40 Q150 40 150 120" />
      <path d="M58 120 Q58 50 100 50 Q142 50 142 120" strokeWidth={1} />
      {bow(100, 44, 0.9)}
      <path d={rose(74, 112, 11)} />
      <path d={rose(102, 106, 12)} />
      <path d={rose(128, 112, 10)} />
      {leaf(58, 116, -160, 18)}
      {leaf(142, 116, -20, 18)}
      <path d="M40 124 L160 124 L146 206 Q100 216 54 206 Z" />
      {[140, 156, 172, 188].map((y) => <path key={y} d={`M${44 + (y - 124) * 0.17} ${y} Q100 ${y + 8} ${156 - (y - 124) * 0.17} ${y}`} strokeWidth={1} />)}
      {[70, 86, 100, 114, 130].map((x) => <path key={x} d={`M${x} 126 L${x + (x - 100) * -0.12} 208`} strokeWidth={1} />)}
    </svg>
  );
}

export function GiftBoxDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 200 240" className={className} aria-hidden {...line}>
      <path d="M48 112 L152 112 L152 206 L48 206 Z" />
      <path d="M40 92 L160 92 L160 114 L40 114 Z" />
      <path d="M92 92 L92 206 M108 92 L108 206" />
      <path d="M100 92 C80 62 56 70 66 86 C72 94 92 94 100 92 Z" />
      <path d="M100 92 C120 62 144 70 134 86 C128 94 108 94 100 92 Z" />
      <circle cx="100" cy="91" r="3" fill="currentColor" />
      <path d="M120 150 L140 140 M140 140 l6 16 l-14 6 l-6 -16 z" strokeWidth={1.2} />
      {[[60, 132], [70, 182], [132, 186], [64, 158]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x - 4} ${y} L${x + 4} ${y} M${x} ${y - 4} L${x} ${y + 4}`} strokeWidth={1} />)}
    </svg>
  );
}

export function CardDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 200 160" className={className} aria-hidden {...line}>
      <path d="M30 30 L170 30 L170 130 L30 130 Z" />
      <path d="M86 58 q14 -16 28 0 q-2 14 -14 14 q-12 0 -14 -14" />
      <path d="M100 44 L100 36 M100 34 q4 -4 0 -8 q-4 4 0 8" />
      <path d="M84 60 L90 80 L110 80 L116 60" />
      <path d="M54 104 q6 -14 12 0 q4 10 10 -2 q4 -8 8 2 q4 8 10 -4 q6 -10 10 2 q4 8 10 -2 q4 -6 8 2 q4 8 12 0" />
    </svg>
  );
}

export function BowDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 120 90" className={className} aria-hidden {...line}>
      <g transform="translate(60 34) scale(2.2)">
        <path d="M0 0 C-10 -9 -20 -4 -16 3 C-13 8 -5 4 0 0 Z" />
        <path d="M0 0 C10 -9 20 -4 16 3 C13 8 5 4 0 0 Z" />
        <path d="M0 0 C-3 8 -7 16 -10 22 M0 0 C3 8 7 16 10 22" />
      </g>
      <circle cx="60" cy="34" r="4" fill="currentColor" />
      {[[30, 62], [44, 72], [76, 72], [90, 62]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" />)}
    </svg>
  );
}

export function TagDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden {...line}>
      <path d="M20 20 Q40 30 46 44" strokeWidth={1.2} />
      <path d="M44 40 L96 58 L82 100 L30 82 Z" />
      <circle cx="46" cy="50" r="3" />
      <path d="M48 70 L80 81 M44 80 L70 89" strokeWidth={1.2} />
    </svg>
  );
}

export function Sprig({ className }: P) {
  return (
    <svg viewBox="0 0 120 24" className={className} aria-hidden {...line}>
      <path d="M6 12 L114 12" strokeWidth={1} />
      {leaf(40, 12, -35, 12)}
      {leaf(48, 12, 35, 12)}
      {leaf(72, 12, -145, 12)}
      {leaf(80, 12, 145, 12)}
      <path d={rose(60, 12, 5, 2)} strokeWidth={1.2} />
    </svg>
  );
}

/** The round "Made with love" sticker from the packaging. */
export function Sticker({ className, dark = false }: P & { dark?: boolean }) {
  const ring = "MADE WITH LOVE · THE BOUQUETS · BY EEMAN DAR · ";
  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label="Made with love, The Bouquets, by Eeman Dar">
      <defs><path id="sticker-ring" d="M80 80 m-58 0 a58 58 0 1 1 116 0 a58 58 0 1 1 -116 0" /></defs>
      <circle cx="80" cy="80" r="76" fill={dark ? "#1b2a22" : "#fdfcf9"} stroke={dark ? "#fdfcf9" : "#1b2a22"} strokeWidth="1.2" />
      <circle cx="80" cy="80" r="46" fill="none" stroke={dark ? "#fdfcf9" : "#1b2a22"} strokeWidth="0.8" />
      <text fill={dark ? "#fdfcf9" : "#1b2a22"} fontSize="10.5" letterSpacing="2.2" fontFamily="var(--font-sans-family), sans-serif">
        <textPath href="#sticker-ring">{ring}</textPath>
      </text>
      <text x="80" y="76" textAnchor="middle" fill={dark ? "#fdfcf9" : "#1b2a22"} fontSize="17" fontFamily="var(--font-serif), serif">The</text>
      <text x="80" y="96" textAnchor="middle" fill={dark ? "#fdfcf9" : "#1b2a22"} fontSize="17" fontFamily="var(--font-serif), serif">Bouquets</text>
    </svg>
  );
}

/** The black brand tag that hangs off every bouquet. */
export function BrandTag({ className = "" }: P) {
  return (
    <span className={`inline-block bg-forest-950 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-cream-50 ${className}`}>The Bouquets</span>
  );
}


/** A small five-petal bloom, filled. Used as a decorative accent. */
export function Bloom({ className, petal = "#f1c9c6", center = "#e7b75f", stroke = "#c98482" }: P & { petal?: string; center?: string; stroke?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="20" cy="11" rx="7" ry="9.5" fill={petal} stroke={stroke} strokeWidth="1.1" transform={`rotate(${a} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="5" fill={center} stroke="#b8913a" strokeWidth="1" />
    </svg>
  );
}

/** A row of scallops, like the edge of cake paper. `color` fills the scallops; they hang down from the top. */
export function Scallop({ color, className = "", size = 22 }: { color: string; className?: string; size?: number }) {
  return (
    <div
      aria-hidden
      className={`h-[11px] w-full ${className}`}
      style={{ background: `radial-gradient(circle at ${size / 2}px 0, ${color} ${size / 2 - 0.5}px, transparent ${size / 2}px) 0 0 / ${size}px ${size / 2}px repeat-x` }}
    />
  );
}

export { rose as roseSpiral };
