/* Soft petals drifting down behind the hero. Pure CSS animation, values are fixed so server & client match. */
const COLORS = ["#E9C3C0", "#F3DCD8", "#F1C9B7", "#E7A9A6", "#D3DFCF"];

export default function Petals({ count = 16 }: { count?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => {
        const r = (n: number) => ((i * 9301 + n * 49297) % 233280) / 233280; // deterministic pseudo-random
        const size = 10 + r(1) * 12;
        return (
          <span
            key={i}
            className="absolute top-0 block"
            style={{
              left: `${r(2) * 100}%`,
              width: size,
              height: size * 1.3,
              background: COLORS[i % COLORS.length],
              borderRadius: "80% 0 80% 0",
              animation: `fall ${14 + r(3) * 12}s linear ${-r(4) * 24}s infinite`,
              ["--drift" as string]: `${(r(5) - 0.5) * 220}px`,
              ["--spin" as string]: `${(r(6) > 0.5 ? 1 : -1) * (300 + r(7) * 400)}deg`,
            }}
          />
        );
      })}
    </div>
  );
}
