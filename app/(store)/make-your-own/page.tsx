import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { LAHORE_AREAS } from "@/lib/format";
import PageIntro from "@/components/store/PageIntro";
import CustomBuilder from "./CustomBuilder";

export const metadata = { title: "Custom orders", description: "Design a custom bouquet, gift basket, box or cake and send it to us on WhatsApp." };

export default async function MakeYourOwn() {
  const [occasions, s] = await Promise.all([db.occasion.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true } }), getSettings()]);
  return (
    <>
      <PageIntro eyebrow="Custom orders" title="Tell us what you have in mind"
        text="Fill in what you can. Your brief opens in WhatsApp, where we will confirm the details and send a quote." />
      <CustomBuilder occasions={occasions.map((o) => o.name)} whatsapp={s.whatsapp} areas={LAHORE_AREAS} />
    </>
  );
}
