/* Illustrated placeholder used until a real photo is uploaded for a product. */

const PALETTES = [
  { bg: "#EEDFD8", petal: "#E7A9A6", petalDeep: "#C47878", accent: "#F6D9CF", wrap: "#F9F1E7", wrap2: "#D9B9A6" },
  { bg: "#DFE7DA", petal: "#F1C9B7", petalDeep: "#D29178", accent: "#FBEBDD", wrap: "#24503A", wrap2: "#183626" },
  { bg: "#F2E6D3", petal: "#B5444E", petalDeep: "#7E2733", accent: "#E9C3C0", wrap: "#1A3829", wrap2: "#0F2218" },
  { bg: "#E7E1EC", petal: "#F4E3C8", petalDeep: "#D2B07A", accent: "#FFFFFF", wrap: "#EADCF0", wrap2: "#BFA6CB" },
  { bg: "#F3E9CF", petal: "#F2C14E", petalDeep: "#D4952B", accent: "#FBE6A8", wrap: "#F7F2E8", wrap2: "#C9A96E" },
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

type P = (typeof PALETTES)[number];

const Rose = ({ x, y, r, p }: { x: number; y: number; r: number; p: P }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={p.petal} />
    <path d={`M ${-r * 0.62} ${r * 0.1} A ${r * 0.6} ${r * 0.6} 0 1 1 ${r * 0.35} ${r * 0.5}`} fill="none" stroke={p.petalDeep} strokeWidth={r * 0.09} strokeLinecap="round" />
    <path d={`M ${-r * 0.25} ${-r * 0.05} A ${r * 0.28} ${r * 0.28} 0 1 0 ${r * 0.22} ${r * 0.12}`} fill="none" stroke={p.petalDeep} strokeWidth={r * 0.09} strokeLinecap="round" />
  </g>
);

const Leaf = ({ x, y, a, s = 1, c = "#2E6148" }: { x: number; y: number; a: number; s?: number; c?: string }) => (
  <path transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} d="M0 0 C 12 -14 12 -40 0 -56 C -12 -40 -12 -14 0 0 Z" fill={c} />
);

const Dots = ({ pts, c = "#FFFFFF" }: { pts: [number, number][]; c?: string }) => (
  <g fill={c}>{pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.2} />)}</g>
);

function Bouquet({ p }: { p: P }) {
  return (
    <g>
      <Leaf x={150} y={250} a={-50} s={1.3} />
      <Leaf x={252} y={250} a={48} s={1.3} c="#477A5F" />
      <Leaf x={200} y={200} a={-8} s={1.4} c="#3A6D52" />
      <Rose x={160} y={205} r={34} p={p} />
      <Rose x={240} y={200} r={36} p={p} />
      <Rose x={200} y={160} r={38} p={p} />
      <Rose x={200} y={235} r={30} p={p} />
      <circle cx={130} cy={170} r={16} fill={p.accent} />
      <circle cx={272} cy={160} r={14} fill={p.accent} />
      <Dots pts={[[150, 130], [252, 128], [120, 210], [282, 220], [176, 118], [228, 116], [140, 150]]} />
      <path d="M108 238 L292 238 L214 448 L186 448 Z" fill={p.wrap2} />
      <path d="M122 246 L278 246 L204 448 L196 448 Z" fill={p.wrap} />
      <path d="M200 246 L200 448" stroke={p.wrap2} strokeOpacity={0.35} strokeWidth={2} />
      <g transform="translate(200 360)">
        <path d="M0 0 C -30 -26 -52 -6 -34 10 C -22 20 -8 8 0 0 Z" fill={p.petalDeep} />
        <path d="M0 0 C 30 -26 52 -6 34 10 C 22 20 8 8 0 0 Z" fill={p.petalDeep} />
        <path d="M-2 2 L -20 48 M 2 2 L 22 46" stroke={p.petalDeep} strokeWidth={6} strokeLinecap="round" />
        <circle r={7} fill={p.petal} />
      </g>
    </g>
  );
}

function Cake({ p }: { p: P }) {
  return (
    <g>
      <ellipse cx={200} cy={412} rx={130} ry={16} fill="#000" opacity={0.06} />
      <path d="M70 404 h260" stroke="#C9A96E" strokeWidth={6} strokeLinecap="round" />
      <rect x={100} y={300} width={200} height={104} rx={14} fill="#FBF6EE" />
      <rect x={140} y={222} width={120} height={84} rx={12} fill="#FBF6EE" />
      <path d="M100 318 q 12 22 24 0 q 12 26 24 0 q 12 18 24 0 q 12 28 24 0 q 12 20 24 0 q 12 26 24 0 q 12 18 24 0 q 12 24 32 0 V 312 a 12 12 0 0 0 -12 -12 H 112 a 12 12 0 0 0 -12 12 Z" fill={p.petal} />
      <path d="M140 238 q 10 18 20 0 q 10 22 20 0 q 10 14 20 0 q 10 22 20 0 q 10 16 20 0 q 10 20 20 0 V 234 a 12 12 0 0 0 -12 -12 H 152 a 12 12 0 0 0 -12 12 Z" fill={p.petal} />
      <Dots pts={[[120, 378], [150, 384], [180, 378], [210, 384], [240, 378], [270, 384], [160, 286], [190, 290], [220, 286], [250, 290]]} c="#C9A96E" />
      <Leaf x={172} y={222} a={-55} s={0.8} />
      <Leaf x={230} y={222} a={55} s={0.8} c="#477A5F" />
      <Rose x={186} y={204} r={22} p={p} />
      <Rose x={218} y={198} r={24} p={p} />
      <circle cx={160} cy={210} r={9} fill={p.accent} />
      <circle cx={244} cy={212} r={8} fill={p.accent} />
    </g>
  );
}

function Basket({ p }: { p: P }) {
  return (
    <g>
      <path d="M110 258 C 110 120, 290 120, 290 258" fill="none" stroke="#B08D4F" strokeWidth={12} strokeLinecap="round" />
      <Leaf x={140} y={262} a={-60} s={1.1} />
      <Leaf x={262} y={262} a={60} s={1.1} c="#477A5F" />
      <rect x={160} y={186} width={34} height={70} rx={6} fill={p.wrap2} transform="rotate(-10 177 220)" />
      <rect x={222} y={192} width={28} height={64} rx={14} fill="#F7F2E8" />
      <Rose x={150} y={238} r={26} p={p} />
      <Rose x={250} y={240} r={24} p={p} />
      <Rose x={204} y={232} r={28} p={p} />
      <Dots pts={[[128, 214], [276, 214], [180, 200], [236, 186]]} />
      <path d="M96 258 H304 L280 410 Q 278 420 266 420 H134 Q 122 420 120 410 Z" fill="#C9A96E" />
      {[290, 322, 354, 386].map((y) => (
        <path key={y} d={`M${102 + (y - 258) * 0.12} ${y} H${298 - (y - 258) * 0.12}`} stroke="#A98A50" strokeWidth={3} />
      ))}
      {[140, 170, 200, 230, 260].map((x) => (
        <path key={x} d={`M${x} 262 L${x + (x - 200) * -0.12} 416`} stroke="#A98A50" strokeWidth={3} />
      ))}
      <rect x={92} y={252} width={216} height={14} rx={7} fill="#B08D4F" />
    </g>
  );
}

function Box({ p }: { p: P }) {
  return (
    <g>
      <ellipse cx={200} cy={418} rx={120} ry={18} fill="#000" opacity={0.06} />
      <path d="M86 250 V 392 A 114 30 0 0 0 314 392 V 250 Z" fill={p.wrap} />
      <path d="M86 330 V 352 A 114 30 0 0 0 314 352 V 330 A 114 30 0 0 1 86 330 Z" fill={p.petalDeep} opacity={0.85} />
      <ellipse cx={200} cy={250} rx={114} ry={30} fill={p.wrap2} />
      {[
        [130, 240], [170, 232], [210, 230], [250, 234], [282, 244],
        [116, 254], [152, 258], [192, 260], [232, 260], [268, 258],
        [150, 214], [190, 208], [230, 210], [264, 220],
      ].map(([x, y], i) => <Rose key={i} x={x} y={y} r={23} p={p} />)}
      <Leaf x={92} y={246} a={-70} s={0.7} />
      <Leaf x={308} y={246} a={70} s={0.7} c="#477A5F" />
    </g>
  );
}

function Tulip({ x, y, h, p, a = 0 }: { x: number; y: number; h: number; p: P; a?: number }) {
  return (
    <g transform={`rotate(${a} ${x} ${y})`}>
      <path d={`M${x} ${y} V ${y - h}`} stroke="#2E6148" strokeWidth={5} strokeLinecap="round" />
      <path transform={`translate(${x} ${y - h})`} d="M-20 -6 C -22 -34 -10 -44 0 -30 C 10 -44 22 -34 20 -6 C 16 12 -16 12 -20 -6 Z" fill={p.petal} />
      <path transform={`translate(${x} ${y - h})`} d="M0 -30 C -6 -14 -6 0 0 8" stroke={p.petalDeep} strokeWidth={3} fill="none" />
    </g>
  );
}

function Flowers({ p }: { p: P }) {
  return (
    <g>
      <Leaf x={176} y={330} a={-30} s={1.6} />
      <Leaf x={224} y={330} a={30} s={1.6} c="#477A5F" />
      <Tulip x={200} y={330} h={200} p={p} />
      <Tulip x={200} y={330} h={170} p={p} a={-16} />
      <Tulip x={200} y={330} h={170} p={p} a={16} />
      <Tulip x={200} y={330} h={140} p={p} a={-30} />
      <Tulip x={200} y={330} h={140} p={p} a={30} />
      <Dots pts={[[150, 170], [250, 168], [170, 120], [232, 118], [128, 220], [272, 222]]} />
      <path d="M150 318 H250 L238 430 Q 236 440 226 440 H174 Q 164 440 162 430 Z" fill={p.wrap2} />
      <path d="M150 318 H250 L247 346 H153 Z" fill={p.wrap} opacity={0.6} />
    </g>
  );
}

export default function ProductArt({ type, seed, className = "" }: { type: string; seed: string; className?: string }) {
  const h = hash(seed);
  const p = /red|valentine|midnight|ferrero/i.test(seed) ? PALETTES[2] : PALETTES[h % PALETTES.length];
  const Art =
    type === "CAKE" ? Cake : type === "BASKET" ? Basket : type === "BOX" ? Box : type === "FLOWERS" ? Flowers : Bouquet;
  return (
    <svg viewBox="0 0 400 500" className={className} style={{ background: p.bg }} role="img" aria-label="">
      <defs>
        <radialGradient id={`g${h}`} cx="50%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#g${h})`} />
      {type === "COMBO" ? (
        <g>
          <g transform="translate(-30 90) scale(0.72)"><Cake p={p} /></g>
          <g transform="translate(150 50) scale(0.72)"><Bouquet p={p} /></g>
        </g>
      ) : (
        <Art p={p} />
      )}
    </svg>
  );
}
