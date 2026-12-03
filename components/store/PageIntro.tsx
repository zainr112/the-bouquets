import { RiseText, Reveal } from "./Reveal";

export default function PageIntro({ eyebrow, title, italic, text, bg = "" }: { eyebrow: string; title: string; italic?: string; text?: string; bg?: string }) {
  return (
    <section className={`relative overflow-hidden ${bg}`}>
      <div className="mx-auto max-w-7xl px-5 pt-16 pb-12 md:px-8 md:pt-24 md:pb-16">
        <Reveal><div className="eyebrow mb-5 text-forest-700">{eyebrow}</div></Reveal>
        <h1 className="max-w-4xl text-[clamp(3rem,7vw,5.8rem)] leading-[0.92]">
          <RiseText text={title} />
          {italic && <><br /><RiseText text={italic} className="italic text-forest-600" delay={0.15} /></>}
        </h1>
        {text && <Reveal delay={0.3}><p className="mt-6 max-w-xl text-lg text-forest-900/65">{text}</p></Reveal>}
      </div>
    </section>
  );
}
