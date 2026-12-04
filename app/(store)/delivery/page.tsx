import { db } from "@/lib/db";
import { deliveryAreas, getSettings } from "@/lib/settings";
import { rs, waLink } from "@/lib/format";
import PageIntro from "@/components/store/PageIntro";

export const metadata = { title: "Delivery & FAQ" };

export default async function Delivery() {
  const [s, stores] = await Promise.all([
    getSettings(),
    db.bakeryAccount.findMany({ where: { active: true, showOnSite: true }, orderBy: { branch: "asc" } }),
  ]);
  const areas = deliveryAreas(s);
  const faqs: [string, string][] = [
    ["Where do you deliver?", "Anywhere within Lahore. The delivery charge depends on your area and is shown at checkout before you place the order."],
    ["When will my order arrive?", "Delivery timing depends on the order. Once you place it, we confirm the delivery date and time with you on WhatsApp."],
    ["How do I pay?", "By bank transfer. Account details are shown after you place your order; send us a screenshot of the transfer on WhatsApp and we will confirm."],
    ["Can I add my own gifts?", "Yes. Chocolates, perfume, a soft toy or cash for a money bouquet. Send them to us and we will build the arrangement around them."],
    ...(stores.length ? [["Can I buy in person?", `A selection of ready-made pieces is available at ${stores.map((b) => `${b.name} ${b.branch}`).join(", ")}.`] as [string, string]] : []),
  ];

  return (
    <>
      <PageIntro eyebrow="Delivery & FAQ" title="Delivery across" italic="Lahore" text="Charges depend on your area and are shown at checkout. Payment is by bank transfer." />

      <section className="container-x section-y grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <div>
          <h2 className="text-[32px] md:text-[40px]">Delivery charges</h2>
          <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-forest-900/65">
            Your area not listed? <a href={waLink(s.whatsapp, "Hi! Do you deliver to ")} target="_blank" rel="noreferrer" className="underline underline-offset-2">Message us</a>.
          </p>
          {areas.length > 0 && (
            <ul className="mt-8 grid border-t border-line text-[14px] sm:grid-cols-2 sm:gap-x-8">
              {areas.map((a) => (
                <li key={a.name} className="flex justify-between border-b border-line py-3">
                  <span>{a.name}</span>
                  <span className="tabular-nums text-forest-900/70">{a.fee ? rs(a.fee) : "Free"}</span>
                </li>
              ))}
            </ul>
          )}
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
            <div className="mt-8 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
              {stores.map((b) => (
                <div key={b.id} className="border-b border-line py-6 sm:pr-6">
                  <div className="font-display text-[24px] leading-tight">{b.name}</div>
                  <div className="mt-1 text-[13px] uppercase tracking-[0.12em] text-stone-500">{b.branch}</div>
                  {b.address && <div className="mt-3 text-[14px] text-forest-900/65">{b.address}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
