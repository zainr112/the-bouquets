import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { deliveryFee, getSettings } from "@/lib/settings";
import OrderForm from "../../new/OrderForm";

export default async function EditOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [o, products, s] = await Promise.all([
    db.order.findUnique({ where: { id }, include: { items: true } }),
    db.product.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, price: true, type: true } }),
    getSettings(),
  ]);
  if (!o) notFound();
  return (
    <>
      <Link href={`/admin/orders/${o.id}`} className="mb-4 inline-block text-sm text-forest-700">← Order {o.code}</Link>
      <PageHead title={`Edit order ${o.code}`} sub="Change items, prices, delivery or customer details. The invoice updates with it." />
      <OrderForm
        products={products}
        defaultFee={deliveryFee(s)}
        initial={{
          id: o.id, customerName: o.customerName, phone: o.phone, address: o.address, area: o.area ?? "", deliveryDate: o.deliveryDate ?? "",
          cardMessage: o.cardMessage ?? "", notes: o.notes ?? "", deliveryFee: o.deliveryFee, discount: o.discount, voucherCode: o.voucherCode, paid: o.paymentStatus === "PAID",
          items: o.items.map((i) => ({ productId: i.productId, name: i.name, quantity: i.quantity, price: i.price, message: i.message })),
        }}
      />
    </>
  );
}
