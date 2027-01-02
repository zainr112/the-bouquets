import { db } from "@/lib/db";
import { deliveryFee, getSettings } from "@/lib/settings";
import { CartProvider } from "@/lib/cart";
import { SavedProvider } from "@/lib/saved";
import Header from "@/components/store/Header";
import Footer from "@/components/store/Footer";
import CartDrawer from "@/components/store/CartDrawer";
import Delight from "@/components/store/Delight";
import SaleBanner from "@/components/store/SaleBanner";
import WhatsAppButton from "@/components/store/WhatsAppButton";
import { liveBanners } from "@/lib/marketing";
import { SITE_URL, SITE_NAME, SITE_ALT_NAMES, SITE_DESCRIPTION, jsonLd } from "@/lib/site";
import { PAY_LABEL, methodsFor, parseCutoff, payLine, payOptions, promiseLine } from "@/lib/order-options";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [occasions, s, banners, addOns] = await Promise.all([
    db.occasion.findMany({ orderBy: { name: "asc" }, select: { name: true, slug: true, tagline: true } }),
    getSettings(),
    liveBanners(),
    // little extras offered in the bag: cakes and gift boxes, favourites first
    db.product.findMany({ where: { active: true, inStock: true, image: { not: null }, type: { in: ["CAKE", "BOX"] } }, select: { id: true, slug: true, name: true, price: true, image: true, type: true }, orderBy: [{ trending: "desc" }, { price: "asc" }], take: 8 }),
  ]);
  const rating = Number(s.googleRating), reviews = Number(s.googleReviewCount);
  const pay = payOptions(s);
  const business = {
    "@context": "https://schema.org",
    "@type": "Florist",
    "@id": `${SITE_URL}/#business`,
    name: SITE_NAME,
    alternateName: SITE_ALT_NAMES,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.png`,
    image: `${SITE_URL}/icon.png`,
    telephone: s.whatsapp,
    currenciesAccepted: "PKR",
    paymentAccepted: methodsFor(pay).map((m) => PAY_LABEL[m]).join(", "),
    address: { "@type": "PostalAddress", addressLocality: "Lahore", addressRegion: "Punjab", addressCountry: "PK", streetAddress: s.businessAddress },
    areaServed: { "@type": "City", name: "Lahore" },
    sameAs: [s.instagram && `https://instagram.com/${s.instagram.replace(/^@/, "")}`, s.googleReviewsUrl].filter(Boolean),
    ...(rating > 0 && reviews > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating, reviewCount: reviews, bestRating: 5 } } : {}),
  };
  // Google takes the site name shown in results from here; alternateName covers how people write it.
  const site = {
    "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE_URL}/#website`,
    name: SITE_NAME, alternateName: SITE_ALT_NAMES, url: `${SITE_URL}/`, publisher: { "@id": `${SITE_URL}/#business` },
  };
  return (
    <CartProvider>
    <SavedProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd([business, site])} />
      <div className="tb-cursor tb-store flex min-h-screen flex-col">
        <Header occasions={occasions} announcement={s.announcement} whatsapp={s.whatsapp} />
        <SaleBanner banners={banners.map(({ id, title, subtitle, code, link, theme }) => ({ id, title, subtitle, code, link, theme }))} />
        <main className="flex-1">{children}</main>
        <Footer occasions={occasions} whatsapp={s.whatsapp} instagram={s.instagram} />
        <CartDrawer fee={deliveryFee(s)} pay={payLine(pay)} promise={promiseLine(parseCutoff(s.sameDayCutoff))} addOns={addOns} whatsapp={s.whatsapp} />
        <Delight />
        <WhatsAppButton whatsapp={s.whatsapp} />
      </div>
    </SavedProvider>
    </CartProvider>
  );
}
