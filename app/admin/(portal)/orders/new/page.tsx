import { PageHead } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import OrderForm from "./OrderForm";

export default async function NewOrder() {
  const [products, s] = await Promise.all([
    db.product.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, price: true, type: true } }),
    getSettings(),
  ]);
  return (
    <>
      <PageHead title="Log an order" sub="For orders that came in on Instagram, WhatsApp or by phone — so all your sales are in one place." />
      <OrderForm products={products} deliveryFee={Number(s.deliveryFee) || 0} />
    </>
  );
}
