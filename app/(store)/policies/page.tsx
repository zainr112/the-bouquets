import Link from "next/link";
import { getSettings, deliveryFee } from "@/lib/settings";
import { rs, waLink } from "@/lib/format";
import PageIntro from "@/components/store/PageIntro";

export const metadata = {
  title: "Policies: returns, refunds, delivery and privacy",
  description: "How returns, refunds, cancellations, delivery, payment and privacy work at The Bouquets, Lahore.",
  alternates: { canonical: "/policies" },
};

/** Store rules in plain words. Section ids are linked from the footer and checkout. */
export default async function Policies() {
  const s = await getSettings();
  const fee = rs(deliveryFee(s));
  const wa = waLink(s.whatsapp, "Hi The Bouquets, I have a question about my order.");

  const sections: { id: string; title: string; points: React.ReactNode[] }[] = [
    {
      id: "returns",
      title: "Returns and refunds",
      points: [
        "Flowers, cakes and gift arrangements are fresh and made to order, so we cannot take them back once delivered.",
        "If something arrives damaged, is not what you ordered, or is missing an item, message us on WhatsApp within 2 hours of delivery with photos. We will put it right with a replacement, a refund or store credit, whichever suits the problem.",
        "Approved refunds are sent by bank transfer to the account you paid from, within 5 working days.",
        "Natural differences are not faults: flowers open and change over the day, and no two hand-made bouquets look exactly alike.",
        "We cannot refund an order that could not be delivered because of a wrong address or phone number, or because nobody was there to receive it.",
      ],
    },
    {
      id: "cancellations",
      title: "Cancellations and changes",
      points: [
        "Cancel at least 24 hours before your delivery date for a full refund.",
        "Within 24 hours of delivery we have usually bought the flowers and started work, so we can offer store credit for the amount paid instead of a refund.",
        "Custom orders and personalised items (names, printed photos, money bouquets) cannot be cancelled once we have started making them.",
        "You can change the card message, delivery address or time up to 24 hours before delivery. Later changes are made if we can.",
      ],
    },
    {
      id: "delivery",
      title: "Delivery",
      points: [
        <>We deliver anywhere in Lahore for one flat charge of {fee}. We do not deliver outside Lahore at the moment.</>,
        "Delivery timing depends on the order. After you order, we confirm the date and time with you on WhatsApp.",
        "Please give a working phone number for the person receiving the gift. If they cannot be reached or are not there, we will contact you. A second delivery attempt may carry another delivery charge.",
        "Busy days such as Valentine's Day, Mother's Day and Eid fill up early, so order ahead. Timing on those days may be wider.",
      ],
    },
    {
      id: "payment",
      title: "Payment",
      points: [
        "We accept bank transfer. Account details are shown after you place your order.",
        "Your order is confirmed once the transfer reaches us. Send us a screenshot on WhatsApp to speed this up.",
        "Prices are in Pakistani rupees and include everything except delivery, which is shown at checkout.",
        "Vouchers and friend codes are applied at checkout, one per order, and cannot be exchanged for cash.",
      ],
    },
    {
      id: "flowers",
      title: "Flowers, substitutions and cakes",
      points: [
        "Flowers are seasonal. If a flower in your order is not available, we replace it with one of the same colour and equal or higher value.",
        "Photos show the style of each piece. Wraps, ribbons and fillers may vary a little with what is fresh that day.",
        "Cakes may contain eggs, dairy, gluten and nuts. If anyone has an allergy, tell us before you order.",
        "Keep flowers out of direct sun, recut the stems and change the water every day to make them last longer. Keep cakes in the fridge.",
      ],
    },
    {
      id: "privacy",
      title: "Privacy",
      points: [
        "We collect only what we need for your order: your name, phone number, the recipient's details, the delivery address and your card message. Your email is optional.",
        "We use these to make and deliver your order and to talk to you on WhatsApp about it. We may send you occasional offers; tell us and we will stop.",
        "If you join our newsletter, we email you new arrivals and offers a few times a month. Every email has a link to leave, and one click takes you off the list.",
        "We never sell or share your details, except with the person delivering your order and the service we use to send our newsletter.",
        "If you post a photo or review with us, we may show it on our website or Instagram. Ask us any time and we will take it down.",
        "Your shopping bag is kept in your own browser. To see or delete what we hold about you, message us on WhatsApp.",
      ],
    },
    {
      id: "terms",
      title: "Terms of use",
      points: [
        "By placing an order you agree to these policies.",
        "We may decline an order we cannot make well, for example a design or date we cannot meet. If you have paid, we refund in full.",
        "Prices and products can change. The price you pay is the one shown when you placed your order.",
        "Photos, designs and text on this website belong to The Bouquets.",
        "We may update these policies from time to time. The version on this page applies to new orders.",
      ],
    },
  ];

  return (
    <>
      <PageIntro eyebrow="The small print" title="Our" italic="policies" text="Returns, refunds, delivery, payment and privacy, in plain words. If anything is unclear, just ask us." />
      <section className="container-x section-y grid gap-12 lg:grid-cols-[220px_1fr] lg:gap-20">
        <nav className="lg:sticky lg:top-28 lg:self-start" aria-label="Policies">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {sections.map((x) => (
              <li key={x.id}><a href={`#${x.id}`} className="inline-block rounded-full border border-forest-900/15 px-4 py-1.5 text-[14px] hover:border-forest-900/40 lg:rounded-none lg:border-0 lg:px-0">{x.title}</a></li>
            ))}
          </ul>
        </nav>
        <div className="max-w-2xl space-y-14">
          {sections.map((x) => (
            <article key={x.id} id={x.id} className="scroll-mt-28">
              <h2 className="text-[30px] md:text-[36px]">{x.title}</h2>
              <ul className="mt-5 space-y-3 text-[15px] leading-relaxed text-forest-900/75">
                {x.points.map((p, i) => (
                  <li key={i} className="relative pl-5 before:absolute before:left-0 before:top-[0.65em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-gold-500">{p}</li>
                ))}
              </ul>
            </article>
          ))}
          <div className="border-t border-line pt-10">
            <p className="font-display text-[26px]">Something not right with your order?</p>
            <p className="mt-2 text-[15px] text-forest-900/65">Message us and we will sort it out.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={wa} target="_blank" rel="noreferrer" className="btn-primary px-7 py-3.5">Message us on WhatsApp</a>
              <Link href="/delivery" className="btn-ghost px-7 py-3.5">Delivery &amp; FAQ</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
