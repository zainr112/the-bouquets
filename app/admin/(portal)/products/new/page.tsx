import { db } from "@/lib/db";
import { PageHead } from "@/components/admin/ui";
import ProductForm from "@/components/admin/ProductForm";

export default async function NewProduct() {
  const occasions = await db.occasion.findMany({ orderBy: { sortOrder: "asc" } });
  return (<><PageHead title="New product" /><ProductForm occasions={occasions} /></>);
}
