"use client";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { ArrowRight, PenLine, Truck, Gift } from "lucide-react";
import ProductArt from "./ProductArt";
import Petals from "./Petals";
import { HandArrow, Scribble, Sparkle, Tape } from "./Doodles";

const ease = [0.22, 1, 0.36, 1] as const;

function RotatingBadge() {
  const text = "Delivered across Lahore ✿ Made by hand ✿ ";
  return (
    <div className="relative grid h-28 w-28 place-items-center rounded-full bg-forest-800 text-cream-100 shadow-xl md:h-32 md:w-32">
      <motion.svg viewBox="0 0 100 100" className="absolute inset-0" animate={{ rotate: 360 }} transition={{ duration: 22, repeat: Infinity, ease: "linear" }}>
        <defs><path id="circle" d="M50 50 m -38 0 a 38 38 0 1 1 76 0 a 38 38 0 1 1 -76 0" /></defs>
        <text fontSize="7.4" letterSpacing="1.4" fill="currentColor" style={{ textTransform: "uppercase" }}>
          <textPath href="#circle">{text}</textPath>
        </text>
      </motion.svg>
      <motion.span className="font-hand text-4xl text-blush-300" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.4, repeat: Infinity }}>♡</motion.span>
    </div>
  );
}

function Polaroid({ type, seed, caption, rotate, className, delay, tape }: { type: string; seed: string; caption: string; rotate: number; className: string; delay: number; tape: string }) {
  return (
    <motion.div
      className={`absolute ${className}`}
      initial={{ opacity: 0, y: 40, rotate: rotate * 2 }}
      animate={{ opacity: 1, y: 0, rotate }}
      whileHover={{ rotate: 0, scale: 1.06, zIndex: 30 }}
      transition={{ type: "spring", stiffness: 90, damping: 13, delay }}
    >
      <div className="relative bg-cream-50 p-2 pb-10 shadow-[0_18px_40px_-16px_rgba(18,40,29,0.45)] md:p-2.5 md:pb-12">
        <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3" color={tape} />
        <div className="aspect-square overflow-hidden"><ProductArt type={type} seed={seed} className="h-full w-full" /></div>
        <div className="absolute inset-x-0 bottom-2 text-center font-hand text-xl text-forest-800 md:bottom-2.5 md:text-2xl">{caption}</div>
      </div>
    </motion.div>
  );
}

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -30]);

  return (
    <section ref={ref} className="relative overflow-hidden">
      <Petals />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-10 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-14 lg:pb-32">
        <div className="relative z-10">
          <motion.div initial={{ opacity: 0, rotate: -8 }} animate={{ opacity: 1, rotate: -4 }} transition={{ duration: 0.8, ease }}
            className="mb-4 flex w-fit items-end gap-1 text-blush-500">
            <span className="font-hand text-[26px] leading-none md:text-3xl">hand-tied in Lahore, with love</span>
            <HandArrow className="h-10 w-12 translate-y-5 rotate-[20deg]" delay={0.6} />
          </motion.div>

          <h1 className="relative text-[clamp(3.2rem,8vw,6.6rem)] leading-[0.92] text-forest-900">
            {["Flowers that", "say exactly"].map((line, i) => (
              <span key={i} className="block overflow-hidden pb-1">
                <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.1 + i * 0.12, ease }}>{line}</motion.span>
              </span>
            ))}
            <span className="relative block w-fit pb-3">
              <span className="block overflow-hidden">
                <motion.span className="block italic text-blush-500" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.36, ease }}>
                  what you mean.
                </motion.span>
              </span>
              <Scribble className="absolute -bottom-1 left-0 h-5 w-full text-gold-400 md:h-6" delay={1.1} />
            </span>
            <Sparkle className="absolute -top-2 right-[8%] h-7 w-7 text-gold-400 md:right-[18%]" />
            <Sparkle className="absolute top-[42%] -right-2 h-4 w-4 text-blush-500 md:right-[6%]" delay={0.8} />
          </h1>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.7 }}
            className="mt-8 max-w-md text-[17px] leading-relaxed text-forest-900/70">
            Bouquets, cakes, gift baskets and keepsake boxes, made by hand for the people you love. Pick something sweet from the shop, or bring us any idea and we&rsquo;ll make it bloom.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.85, ease }}
            className="mt-9 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary group px-7 py-4">
              Shop the collection <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link href="/make-your-own" className="btn-ghost px-7 py-4">Make your own</Link>
          </motion.div>

          <motion.ul initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.12, delayChildren: 1.1 } } }}
            className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-[13px] text-forest-900/70">
            {[[Truck, "Same-day in Lahore"], [PenLine, "Free handwritten card"], [Gift, "Custom anything"]].map(([I, t]) => {
              const Icon = I as typeof Truck;
              return (
                <motion.li key={t as string} variants={{ h: { opacity: 0, y: 8 }, s: { opacity: 1, y: 0 } }} className="group flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-blush-200 text-forest-800 transition group-hover:rotate-12 group-hover:bg-blush-300">
                    <Icon className="h-4 w-4" strokeWidth={1.6} />
                  </span>
                  {t as string}
                </motion.li>
              );
            })}
          </motion.ul>
        </div>

        <div className="relative h-[470px] sm:h-[580px]">
          {/* soft blob behind the arch */}
          <motion.div aria-hidden className="absolute left-[8%] top-[6%] h-[82%] w-[76%] rounded-[46%_54%_52%_48%/52%_44%_56%_48%] bg-blush-200"
            animate={{ rotate: [0, 8, 0], borderRadius: ["46% 54% 52% 48% / 52% 44% 56% 48%", "54% 46% 44% 56% / 46% 56% 44% 54%", "46% 54% 52% 48% / 52% 44% 56% 48%"] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }} />

          <motion.div style={{ y: y2 }} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.3, delay: 0.2, ease }}
            className="absolute left-[18%] top-0 h-[82%] w-[56%] overflow-hidden rounded-t-[999px] rounded-b-[28px] border-[6px] border-cream-50 shadow-2xl shadow-forest-900/15">
            <ProductArt type="BOUQUET" seed="Blush Garden Bouquet" className="h-full w-full" />
          </motion.div>

          <motion.div style={{ y: y1 }} className="absolute inset-0">
            <Polaroid type="CAKE" seed="Floral Lambeth Cake" caption="birthday cakes!" rotate={7} delay={0.55} tape="rgba(211,223,207,0.85)"
              className="right-0 bottom-10 w-[38%] sm:w-[34%]" />
            <Polaroid type="BOX" seed="Signature Rose Box" caption="rose boxes ♡" rotate={-8} delay={0.75} tape="rgba(233,195,192,0.85)"
              className="left-0 bottom-0 w-[34%] sm:w-[30%]" />
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.6, rotate: -30 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 120, damping: 12, delay: 1 }}
            className="absolute right-[4%] top-[4%] z-20">
            <RotatingBadge />
          </motion.div>
          <Sparkle className="absolute left-[6%] top-[14%] h-6 w-6 text-gold-400" delay={0.4} />
          <Sparkle className="absolute right-[30%] bottom-[2%] h-5 w-5 text-forest-600" delay={1.3} />
        </div>
      </div>
    </section>
  );
}
