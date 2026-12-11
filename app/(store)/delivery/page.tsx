import { deliveryFee, getSettings, DELIVERY_NOTE } from "@/lib/settings";
import { rs } from "@/lib/format";
import { parseCutoff, payLine, payOptions, promiseLine } from "@/lib/order-options";
import { Bloom } from "@/components/store/Doodles";
import PageIntro from "@/components/store/PageIntro";
import ShopStock from "@/components/store/ShopStock";
import { shopShelves } from "@/lib/finance";

export const metadata = {
  title: "Flower & gift delivery in Lahore: charges and FAQ",
  description: "Flowers, cakes and gifts delivered anywhere in Lahore for one flat charge. How delivery, payment and custom orders work.",
  alternates: { canonical: "/delivery" },
};

export default async function Delivery() {
  const [s, stores] = await Promise.all([getSettings(), shopShelves()]);
  const stocked = stores.some((b) => b.items.length);
  const fee = deliveryFee(s);
  const promise = promiseLine(parseCutoff(s.sameDayCutoff)), pays = payLine(payOptions(s));
  const faqs: [string, string][] = [
    ["Where do you deliver?", `Anywhere within Lahore, for a flat ${rs(fee)}. Your flowers ride with us, held upright and handled like glass, so they arrive fresh.`],
    ["When will my order arrive?", `${promise ? `${promise} ` : ""}You choose the delivery date and the time of day at checkout, and we confirm the exact time with you on WhatsApp.`],
    ["How do I pay?", `${pays} Payment details are shown after you place your order; for a transfer, send us the screenshot on WhatsApp and we will confirm.`],
    ["Can I add my own gifts?", "Yes. Chocolates, perfume, a soft toy or cash for a money bouquet. Send them to us and we will build the arrangement around them."],
    ...(stores.length ? [["Can I buy in person?", `A selection of ready-made pieces is available at ${stores.map((b) => `${b.name} ${b.branch}`).join(", ")}.`] as [string, string]] : []),
  ];

  return (
    <>
      <PageIntro eyebrow="Delivery & FAQ" title="Delivery across" italic="Lahore" text={`One charge, ${rs(fee)}, anywhere in Lahore.${promise ? ` ${promise}` : ""} ${pays}`} />

      <section className="container-x section-y grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <div>
          <h2 className="text-[32px] md:text-[40px]">Delivery charges</h2>
          <div className="relative mt-8 max-w-md border border-gold-500/50 bg-blush-100 p-8 outline outline-1 outline-offset-4 outline-gold-500/30">
            <Bloom className="absolute -top-4 right-6 h-9 w-9" />
            <p className="eyebrow text-wine-700">Anywhere in Lahore</p>
            <p className="mt-2 font-display text-[56px] leading-none text-wine-800">{rs(fee)}</p>
            <p className="mt-5 text-[15px] leading-relaxed text-forest-900/75">{DELIVERY_NOTE}</p>
            <p className="mt-4 font-script text-[26px] leading-none text-rose-700">worth every petal</p>
          </div>
        </div>
        <div>
          <h2 className="text-[32px] md:text-[40px]">Questions</h2>
          <div className="mt-8 border-t border-line">
            {faqs.map(([q, a]) => (
              <details key={q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[16px] [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="text-[20px] leading-none text-stone-500 transition group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="pb-6 pr-8 text-[15px] leading-relaxed text-forest-900/65">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {stores.length > 0 && (
        <section id="stores" className="scroll-mt-24 border-t border-line bg-cream-50">
          <div className="container-x section-y">
            <h2 className="text-[32px] md:text-[40px]">Buy in person</h2>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-forest-900/65">A selection of our ready-made bouquets and gifts is available at these bakeries in Lahore.</p>
            {stocked ? <div className="mt-8"><ShopStock shops={stores} /></div> : <div className="mt-8 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
              {stores.map((b) => (
                <div key={b.id} className="border-b border-line py-6 sm:pr-6">
                  <div className="font-display text-[24px] leading-tight">{b.name}</div>
                  <div className="mt-1 text-[13px] uppercase tracking-[0.12em] text-stone-500">{b.branch}</div>
                  {b.address && <div className="mt-3 text-[14px] text-forest-900/65">{b.address}</div>}
                </div>
              ))}
            </div>}
          </div>
        </section>
      )}
    </>
  );
}
