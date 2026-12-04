import { requireOwner } from "@/lib/auth";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageHead } from "@/components/admin/ui";
import DeliveryForm from "./DeliveryForm";

export default async function Deliver({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  const [a, products, lastInvoice] = await Promise.all([
    db.bakeryAccount.findUnique({ where: { id } }),
    db.product.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, price: true } }),
    db.invoice.findFirst({ where: { accountId: id }, orderBy: { issueDate: "desc" }, include: { items: true } }),
  ]);
  if (!a) notFound();
  return (
    <>
      <PageHead title="Deliver stock" sub={`${a.name} · ${a.branch} — an invoice is created automatically, due in ${a.paymentTerms} days.`} />
      <DeliveryForm accountId={a.id} products={products}
        previous={lastInvoice?.items.map((i) => ({ productId: i.productId ?? "", name: i.name, quantity: i.quantity, unitPrice: i.unitPrice })) ?? []} />
    </>
  );
}
