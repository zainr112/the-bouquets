import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageHead } from "@/components/admin/ui";
import ProductForm from "@/components/admin/ProductForm";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { deleteProduct } from "../../../actions";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, occasions] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { occasions: true } }),
    db.occasion.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!product) notFound();
  return (
    <>
      <PageHead title={product.name}>
        <Link href={`/product/${product.slug}`} target="_blank" className="btn-ghost">View on store</Link>
        <form action={deleteProduct.bind(null, product.id)}><ConfirmButton message="Delete this product? Past orders keep their record.">Delete</ConfirmButton></form>
      </PageHead>
      <ProductForm product={product} occasions={occasions} />
    </>
  );
}
