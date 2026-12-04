import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead } from "@/components/admin/ui";
import DeliveryForm from "../../../accounts/[id]/deliver/DeliveryForm";

export default async function EditDeliveryNote({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  const inv = await db.invoice.findUnique({ where: { id }, include: { items: true, account: true } });
  if (!inv) notFound();
  const [products, past] = await Promise.all([
    db.product.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, price: true } }),
    db.invoiceItem.findMany({ where: { productId: null, invoice: { accountId: inv.accountId } }, orderBy: { id: "asc" }, select: { name: true, unitPrice: true } }),
  ]);
  const items = [...new Map(past.map((p) => [p.name, { name: p.name, price: p.unitPrice }])).values()];
  return (
    <>
      <Link href={`/admin/finance/invoices/${inv.id}`} className="mb-4 inline-block text-sm text-forest-700">← {inv.number}</Link>
      <PageHead title={`Edit ${inv.number}`} sub={`${inv.account.name} · ${inv.account.branch}. Fix a wrong quantity, price or date. Stock at the bakery updates with it.`} />
      <DeliveryForm
        accountId={inv.accountId}
        products={products}
        items={items}
        previous={[]}
        initial={{
          id: inv.id,
          issueDate: inv.issueDate.toISOString().slice(0, 10),
          notes: inv.notes ?? "",
          lines: inv.items.map((i) => ({ productId: i.productId ?? "", name: i.name, quantity: i.quantity, unitPrice: i.unitPrice })),
        }}
      />
    </>
  );
}
