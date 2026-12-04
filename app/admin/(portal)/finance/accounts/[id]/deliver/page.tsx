import { requireOwner } from "@/lib/auth";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageHead } from "@/components/admin/ui";
import DeliveryForm from "./DeliveryForm";

export default async function Deliver({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  const [a, products, lastInvoice, pastItems] = await Promise.all([
    db.bakeryAccount.findUnique({ where: { id } }),
    db.product.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, price: true } }),
    db.invoice.findFirst({ where: { accountId: id }, orderBy: { issueDate: "desc" }, include: { items: true } }),
    db.invoiceItem.findMany({ where: { productId: null }, orderBy: { invoice: { issueDate: "asc" } }, select: { name: true, unitPrice: true } }),
  ]);
  const items = [...new Map(pastItems.map((i) => [i.name, i.unitPrice])).entries()].map(([name, price]) => ({ name, price })).sort((x, y) => x.name.localeCompare(y.name));
  if (!a) notFound();
  return (
    <>
      <PageHead title="Deliver stock" sub={`${a.name} · ${a.branch}. This creates a delivery note. The bakery pays only for what it sells.`} />
      <DeliveryForm accountId={a.id} products={products} items={items}
        previous={lastInvoice?.items.map((i) => ({ productId: i.productId ?? "", name: i.name, quantity: i.quantity, unitPrice: i.unitPrice })) ?? []} />
    </>
  );
}
