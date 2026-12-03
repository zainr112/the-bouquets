"use client";
import Link from "next/link";
import { motion } from "motion/react";

type Occ = { id: string; name: string; slug: string; accent: string };

const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** Little line drawings, one per occasion (falls back to a flower). */
function OccasionIcon({ slug }: { slug: string }) {
  const icons: Record<string, React.ReactNode> = {
    birthday: (<><rect x="10" y="24" width="28" height="14" rx="2" {...s} /><path d="M10 30 q3.5 3 7 0 q3.5 3 7 0 q3.5 3 7 0 q3.5 3 7 0" {...s} /><path d="M24 24 V16" {...s} /><path d="M24 9 c-2.5 3 -2.5 5 0 6 c2.5 -1 2.5 -3 0 -6 z" fill="currentColor" stroke="none" /></>),
    anniversary: (<><circle cx="19" cy="29" r="9" {...s} /><circle cx="29" cy="29" r="9" {...s} /><path d="M24 11 l3.5 3.5 -3.5 4 -3.5 -4 z" {...s} /></>),
    "mothers-day": (<><path d="M24 38 C 10 28 8 18 16 14 C 20 12 23 15 24 18 C 25 15 28 12 32 14 C 40 18 38 28 24 38 Z" {...s} /><path d="M18 20 q2 -3 5 -1" {...s} /></>),
    valentines: (<><rect x="8" y="14" width="32" height="22" rx="2" {...s} /><path d="M8 16 L24 27 L40 16" {...s} /><path d="M24 34 c-4 -3 -5 -5 -3 -7 c1 -1 2.5 -.5 3 .8 c.5 -1.3 2 -1.8 3 -.8 c2 2 1 4 -3 7z" fill="currentColor" stroke="none" /></>),
    eid: (<><path d="M30 9 A15 15 0 1 0 39 33 A12 12 0 1 1 30 9 Z" {...s} /><path d="M35 15 l1.2 2.6 2.8.3 -2.1 1.9 .6 2.8 -2.5 -1.4 -2.5 1.4 .6 -2.8 -2.1 -1.9 2.8 -.3z" fill="currentColor" stroke="none" /></>),
    "nikkah-weddings": (<><path d="M12 39 V23 a12 12 0 0 1 24 0 V39" {...s} /><circle cx="14" cy="19" r="2.5" {...s} /><circle cx="24" cy="11" r="2.5" {...s} /><circle cx="34" cy="19" r="2.5" {...s} /><path d="M8 39 H40" {...s} /></>),
    congratulations: (<><path d="M10 39 L18 19 L29 30 Z" {...s} /><path d="M24 14 l2 -4 M31 18 l5 -2 M33 25 l4 1" {...s} /><circle cx="30" cy="10" r="1.3" fill="currentColor" stroke="none" /><circle cx="38" cy="20" r="1.3" fill="currentColor" stroke="none" /></>),
    "get-well-soon": (<><circle cx="24" cy="24" r="7" {...s} /><path d="M24 9 v4 M24 35 v4 M9 24 h4 M35 24 h4 M13.4 13.4 l2.8 2.8 M31.8 31.8 l2.8 2.8 M13.4 34.6 l2.8 -2.8 M31.8 16.2 l2.8 -2.8" {...s} /></>),
    "just-because": (<><path d="M24 40 V22" {...s} /><path d="M16 12 c0 8 4 10 8 10 c4 0 8 -2 8 -10 l-4 3 -4 -5 -4 5 z" {...s} /><path d="M24 33 c-4 -1 -7 -4 -7 -8 c4 0 7 3 7 8" {...s} /></>),
  };
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 transition-transform duration-500 group-hover:animate-wobble md:h-14 md:w-14" aria-hidden>
      {icons[slug] ?? (<><circle cx="24" cy="24" r="4" {...s} />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="24" cy="15" rx="4.5" ry="7" transform={`rotate(${a} 24 24)`} {...s} />)}</>)}
    </svg>
  );
}

const TILTS = [-3, 2, -1.5, 2.5, -2, 1.5, -2.5, 1, -1];

export default function OccasionTags({ occasions }: { occasions: Occ[] }) {
  return (
    <div className="mx-auto grid max-w-4xl grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:gap-x-8">
      {occasions.map((o, i) => (
        <motion.div
          key={o.id}
          className="flex flex-col items-center"
          initial={{ opacity: 0, y: -30, rotate: TILTS[i % TILTS.length] * 3 }}
          whileInView={{ opacity: 1, y: 0, rotate: TILTS[i % TILTS.length] }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ type: "spring", stiffness: 110, damping: 11, delay: (i % 3) * 0.1 }}
          style={{ transformOrigin: "50% 0" }}
        >
          {/* twine loop */}
          <svg viewBox="0 0 40 30" className="h-7 w-9 text-[#A9784A]" aria-hidden>
            <path d="M20 30 C 6 22, 8 4, 20 2 C 32 4, 34 22, 20 30" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          <Link
            href={`/occasions/${o.slug}`}
            className="group relative -mt-1.5 flex w-full flex-col items-center px-4 pt-8 pb-6 text-center text-forest-900 shadow-[0_14px_30px_-18px_rgba(18,40,29,0.5)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_22px_40px_-18px_rgba(18,40,29,0.55)] md:pt-9 md:pb-7"
            style={{ backgroundColor: o.accent, clipPath: "polygon(22% 0, 78% 0, 100% 16%, 100% 100%, 0 100%, 0 16%)" }}
          >
            <span className="absolute top-3 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-cream-100 ring-2 ring-[#A9784A]/60" />
            <span className="absolute inset-[6px] top-[6px] border border-dashed border-forest-900/15" style={{ clipPath: "polygon(22% 0, 78% 0, 100% 16%, 100% 100%, 0 100%, 0 16%)" }} />
            <span className="text-forest-800"><OccasionIcon slug={o.slug} /></span>
            <span className="mt-3 font-display text-2xl leading-none md:text-[30px]">{o.name}</span>
            <span className="mt-4 text-sm font-medium text-forest-700 transition-all duration-500 md:text-xl md:opacity-0 md:group-hover:opacity-100">take a peek →</span>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
