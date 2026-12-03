"use client";
import { motion } from "motion/react";
import ProductArt from "./ProductArt";
import { Tape } from "./Doodles";

const SHOTS = [
  { type: "BOUQUET", seed: "Sunlit Tulip Wrap", cap: "sunshine wrap", r: -12, x: -210 },
  { type: "BASKET", seed: "Self-Care Gift Basket", cap: "self-care day", r: -4, x: -70 },
  { type: "CAKE", seed: "Chocolate Fudge Cake", cap: "fudge-y ♡", r: 5, x: 70 },
  { type: "BOX", seed: "Chocolate & Bloom Box", cap: "lift the lid!", r: 13, x: 210 },
];
const TAPES = ["rgba(233,195,192,0.85)", "rgba(211,223,207,0.9)", "rgba(201,169,110,0.6)", "rgba(216,207,230,0.9)"];

export default function PolaroidFan() {
  return (
    <motion.div className="relative mx-auto h-64 w-full max-w-xl origin-top max-md:-mb-20 max-md:scale-[0.62] md:h-80" initial="rest" whileInView="in" whileHover="open" viewport={{ once: true, margin: "-60px" }}>
      {SHOTS.map((p, i) => (
        <motion.div key={p.seed} className="absolute left-1/2 top-4 w-36 -ml-18 md:w-44 md:-ml-22"
          variants={{
            rest: { opacity: 0, y: 60, rotate: 0, x: 0 },
            in: { opacity: 1, y: 0, rotate: p.r, x: p.x, transition: { type: "spring", stiffness: 90, damping: 12, delay: i * 0.1 } },
            open: { opacity: 1, y: i % 2 ? -14 : 0, rotate: p.r * 0.6, x: p.x * 1.12, transition: { type: "spring", stiffness: 140, damping: 14 } },
          }}
          whileHover={{ y: -24, rotate: 0, zIndex: 20, scale: 1.05 }}
          style={{ zIndex: i }}>
          <div className="relative bg-cream-50 p-2 pb-10 shadow-[0_18px_40px_-16px_rgba(18,40,29,0.45)]">
            <Tape className="-top-3 left-1/2 -translate-x-1/2 rotate-2" color={TAPES[i]} />
            <div className="aspect-square overflow-hidden"><ProductArt type={p.type} seed={p.seed} className="h-full w-full" /></div>
            <div className="absolute inset-x-0 bottom-2 text-center font-hand text-xl text-forest-800">{p.cap}</div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
