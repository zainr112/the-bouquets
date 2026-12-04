import { Sprig } from "./Doodles";

export default function PageIntro({ eyebrow, title, italic, text, bg = "" }: { eyebrow: string; title: string; italic?: string; text?: string; bg?: string }) {
  return (
    <section className={`border-b border-line ${bg}`}>
      <div className="container-x pt-12 pb-10 text-center md:pt-20 md:pb-14">
        <Sprig className="mx-auto mb-4 h-5 w-28 text-rose-700" />
        <div className="eyebrow mb-4 text-stone-500">{eyebrow}</div>
        <h1 className="mx-auto max-w-3xl text-[40px] md:text-[60px]">
          {title}{italic && <> <em className="font-normal">{italic}</em></>}
        </h1>
        {text && <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-forest-900/65 md:text-[16px]">{text}</p>}
      </div>
    </section>
  );
}
