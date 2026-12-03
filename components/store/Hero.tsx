"use client";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import ProductArt from "./ProductArt";

function RotatingBadge() {
  const text = "Delivered across Lahore ✿ Made by hand ✿ ";
  return (
    <div className="relative grid h-32 w-32 place-items-center rounded-full bg-forest-800 text-cream-100 shadow-xl">
      <motion.svg viewBox="0 0 100 100" className="absolute inset-0" animate={{ rotate: 360 }} transition={{ duration: 22, repeat: Infinity, ease: "linear" }}>
        <defs><path id="circle" d="M50 50 m -38 0 a 38 38 0 1 1 76 0 a 38 38 0 1 1 -76 0" /></defs>
        <text fontSize="7.4" letterSpacing="1.4" fill="currentColor" style={{ textTransform: "uppercase" }}>
          <textPath href="#circle">{text}</textPath>
        </text>
      </motion.svg>
      <span className="font-display text-3xl italic">tb</span>
    </div>
  );
}

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const y3 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <section ref={ref} className="relative overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-10 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-16 lg:pb-28">
        <div className="relative z-10">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}
            className="eyebrow mb-7 flex items-center gap-3 text-forest-700">
            <span className="h-px w-10 bg-forest-700/50" /> Florist &amp; gift studio · Lahore
          </motion.div>
          <h1 className="text-[clamp(3.2rem,8vw,6.8rem)] leading-[0.92] text-forest-900">
            {["Flowers that", "say exactly"].map((line, i) => (
              <span key={i} className="block overflow-hidden pb-1">
                <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.1 + i * 0.12, ease }}>{line}</motion.span>
              </span>
            ))}
            <span className="block overflow-hidden pb-2">
              <motion.span className="block italic text-blush-500" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.36, ease }}>
                what you mean.
              </motion.span>
            </span>
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.7 }}
            className="mt-8 max-w-md text-[17px] leading-relaxed text-forest-900/70">
            Hand-tied bouquets, custom cakes, gift baskets and keepsake boxes. Pick something from the shop, or bring us any idea and we&rsquo;ll make it bloom.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.85, ease }}
            className="mt-10 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary group px-7 py-4">
              Shop the collection <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link href="/make-your-own" className="btn-ghost px-7 py-4">Make your own</Link>
          </motion.div>
        </div>

        <div className="relative h-[460px] sm:h-[560px]">
          <motion.div style={{ y: y2 }} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.3, delay: 0.2, ease }}
            className="absolute left-[14%] top-0 h-[88%] w-[62%] overflow-hidden rounded-t-[999px] rounded-b-[28px] shadow-2xl shadow-forest-900/15">
            <ProductArt type="BOUQUET" seed="Blush Garden Bouquet" className="h-full w-full" />
          </motion.div>
          <motion.div style={{ y: y1 }} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.2, delay: 0.45, ease }}
            className="absolute right-0 bottom-6 h-[44%] w-[38%] overflow-hidden rounded-[24px] shadow-xl shadow-forest-900/15">
            <ProductArt type="CAKE" seed="Floral Lambeth Cake" className="h-full w-full" />
          </motion.div>
          <motion.div style={{ y: y3 }} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.2, delay: 0.6, ease }}
            className="absolute left-0 bottom-0 h-[34%] w-[30%] overflow-hidden rounded-[20px] shadow-xl shadow-forest-900/15">
            <ProductArt type="BOX" seed="Signature Rose Box" className="h-full w-full" />
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.9, ease }}
            className="absolute right-[6%] top-[6%]">
            <RotatingBadge />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
