"use client";
import { motion } from "motion/react";
import { MessageCircleHeart, Palette, Truck } from "lucide-react";

const STEPS = [
  { icon: MessageCircleHeart, t: "Tell us the idea", d: "Occasion, budget, colours, what goes inside. Inspiration photos always help." },
  { icon: Palette, t: "We plan it together", d: "On WhatsApp we suggest flowers & wrapping, share a quote and lock in the date." },
  { icon: Truck, t: "It arrives, they smile", d: "Hand-delivered across Lahore, fresh, with your note written on our card." },
];

export default function CustomSteps() {
  return (
    <div className="relative">
      {/* dotted path that draws as you scroll in */}
      <svg className="absolute left-7 top-8 h-[calc(100%-4rem)] w-6 md:left-8" viewBox="0 0 24 300" preserveAspectRatio="none" aria-hidden>
        <motion.path d="M12 0 C 2 50, 22 100, 12 150 S 2 250, 12 300" fill="none" stroke="var(--color-blush-300)" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 1.6, ease: "easeInOut", delay: 0.3 }} />
      </svg>
      <ol className="space-y-6">
        {STEPS.map(({ icon: Icon, t, d }, i) => (
          <motion.li key={t} className="group relative flex gap-5 rounded-3xl p-3 transition-colors duration-500 hover:bg-cream-100/5 md:gap-7"
            initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, delay: 0.25 + i * 0.25, ease: [0.22, 1, 0.36, 1] }}>
            <motion.span className="relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full bg-blush-300 text-forest-900 shadow-lg md:h-16 md:w-16"
              whileHover={{ rotate: [0, -12, 10, 0], scale: 1.08 }} transition={{ duration: 0.5 }}>
              <Icon className="h-6 w-6" strokeWidth={1.6} />
              <span className="absolute -top-2 -right-2 grid h-7 w-7 place-items-center rounded-full bg-cream-50 font-hand text-xl leading-none text-forest-900">{i + 1}</span>
            </motion.span>
            <div className="pt-1.5">
              <div className="font-display text-3xl">{t}</div>
              <p className="mt-1.5 max-w-sm text-cream-100/65">{d}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
