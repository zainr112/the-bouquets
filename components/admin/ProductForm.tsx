import Link from "next/link";
import type { Occasion, Product } from "@prisma/client";
import { PRODUCT_TYPES } from "@/lib/format";
import { saveProduct } from "@/app/admin/actions";
import ImageInput from "./ImageInput";

export default function ProductForm({ product, occasions }: { product?: Product & { occasions: Occasion[] }; occasions: Occasion[] }) {
  const sel = new Set(product?.occasions.map((o) => o.id));
  return (
    <form action={saveProduct} className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="card space-y-5 p-6">
        <div><label className="label">Name *</label><input name="name" required defaultValue={product?.name} className="field" /></div>
        <div><label className="label">Description</label><textarea name="description" rows={5} defaultValue={product?.description} className="field" /></div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className="label">Type *</label>
            <select name="type" defaultValue={product?.type ?? "BOUQUET"} className="field">{Object.entries(PRODUCT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </div>
          <div><label className="label">Price (Rs.) *</label><input name="price" type="number" min={0} required defaultValue={product?.price} className="field" /></div>
          <div><label className="label">Was price (optional)</label><input name="comparePrice" type="number" min={0} defaultValue={product?.comparePrice ?? ""} className="field" placeholder="Shows a sale tag" /></div>
        </div>
        <div>
          <label className="label">Occasions</label>
          <div className="flex flex-wrap gap-2">
            {occasions.map((o) => (
              <label key={o.id} className="cursor-pointer">
                <input type="checkbox" name="occasions" value={o.id} defaultChecked={sel.has(o.id)} className="peer sr-only" />
                <span className="block rounded-full border border-forest-900/15 px-3.5 py-2 text-sm transition peer-checked:border-forest-800 peer-checked:bg-forest-800 peer-checked:text-cream-100">{o.name}</span>
              </label>
            ))}
          </div>
        </div>
        <div><label className="label">URL slug</label><input name="slug" defaultValue={product?.slug} className="field" placeholder="auto-generated from name" /></div>
      </div>
      <div className="space-y-6">
        <div className="card p-6">
          <label className="label">Photo</label>
          <ImageInput current={product?.image ?? null} />
          {product?.image && <label className="mt-3 flex items-center gap-2 text-sm text-forest-900/60"><input type="checkbox" name="removeImage" /> Remove current photo</label>}
          <p className="mt-2 text-xs text-forest-900/45">Portrait photos (4:5) look best. Until you upload one, a soft illustration is shown.</p>
        </div>
        <div className="card space-y-3 p-6">
          {([["active", "Visible on the store", product?.active ?? true], ["inStock", "In stock", product?.inStock ?? true], ["trending", "Show on Trending page", product?.trending ?? false]] as const).map(([k, l, d]) => (
            <label key={k} className="flex cursor-pointer items-center justify-between text-sm">
              {l}
              <input type="checkbox" name={k} defaultChecked={d} className="h-5 w-5 accent-[#234b37]" />
            </label>
          ))}
        </div>
        <div className="flex gap-2">
          <button className="btn-primary flex-1">{product ? "Save changes" : "Create product"}</button>
          <Link href="/admin/products" className="btn-ghost">Cancel</Link>
        </div>
      </div>
    </form>
  );
}
