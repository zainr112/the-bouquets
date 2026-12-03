import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import PageIntro from "@/components/store/PageIntro";
import CustomBuilder from "./CustomBuilder";

export const metadata = { title: "Make your own", description: "Design a custom bouquet, gift basket, box or cake and send it to us on WhatsApp." };

export default async function MakeYourOwn() {
  const [occasions, s] = await Promise.all([db.occasion.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true } }), getSettings()]);
  return (
    <>
      <PageIntro eyebrow="Make your own" title="Tell us the idea." italic="We'll do the rest."
        text="Fill in what you can — nothing here is final. Your details open straight in WhatsApp, where we'll plan it with you and share a quote." />
      <CustomBuilder occasions={occasions.map((o) => o.name)} whatsapp={s.whatsapp} />
    </>
  );
}
