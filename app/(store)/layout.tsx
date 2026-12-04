import { db } from "@/lib/db";
import { deliveryFee, getSettings } from "@/lib/settings";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/store/Header";
import Footer from "@/components/store/Footer";
import CartDrawer from "@/components/store/CartDrawer";
import Delight from "@/components/store/Delight";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [occasions, s] = await Promise.all([
    db.occasion.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true, slug: true, tagline: true } }),
    getSettings(),
  ]);
  return (
    <CartProvider>
      <div className="tb-cursor flex min-h-screen flex-col">
        <Header occasions={occasions} announcement={s.announcement} whatsapp={s.whatsapp} />
        <main className="flex-1">{children}</main>
        <Footer occasions={occasions} whatsapp={s.whatsapp} instagram={s.instagram} />
        <CartDrawer fee={deliveryFee(s)} />
        <Delight />
      </div>
    </CartProvider>
  );
}
