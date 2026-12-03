import { db } from "@/lib/db";
import { PageHead } from "@/components/admin/ui";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { saveOccasion, deleteOccasion } from "../../actions";

export default async function Occasions() {
  const occasions = await db.occasion.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHead title="Occasions" sub="The event categories shown in the store menu and on the home page." />
      <div className="space-y-3">
        {occasions.map((o) => (
          <div key={o.id} className="card flex flex-col gap-3 p-4 md:flex-row md:items-end">
            <form action={saveOccasion} className="grid flex-1 gap-3 md:grid-cols-[60px_1fr_1.6fr_90px_70px_auto] md:items-end">
              <input type="hidden" name="id" value={o.id} />
              <div><label className="label">Colour</label><input type="color" name="accent" defaultValue={o.accent} className="h-[46px] w-full cursor-pointer rounded-xl border border-forest-900/15" /></div>
              <div><label className="label">Name</label><input name="name" defaultValue={o.name} className="field" /></div>
              <div><label className="label">Tagline</label><input name="tagline" defaultValue={o.tagline} className="field" /></div>
              <div><label className="label">Slug</label><input name="slug" defaultValue={o.slug} className="field" /></div>
              <div><label className="label">Order</label><input name="sortOrder" type="number" defaultValue={o.sortOrder} className="field" /></div>
              <button className="btn-primary">Save</button>
            </form>
            <form action={deleteOccasion.bind(null, o.id)}>
              <ConfirmButton message={`Delete "${o.name}"? Products stay, they just lose this tag.`} className="btn text-sm text-rose-700 hover:bg-blush-200">Delete</ConfirmButton>
            </form>
            <div className="text-xs text-forest-900/45 md:w-20 md:pb-3">{o._count.products} products</div>
          </div>
        ))}
      </div>
      <h2 className="mt-12 mb-4 text-3xl">Add an occasion</h2>
      <form action={saveOccasion} className="card grid gap-3 p-4 md:grid-cols-[60px_1fr_1.6fr_70px_auto] md:items-end">
        <div><label className="label">Colour</label><input type="color" name="accent" defaultValue="#E9C3C0" className="h-[46px] w-full cursor-pointer rounded-xl border border-forest-900/15" /></div>
        <div><label className="label">Name</label><input name="name" required placeholder="e.g. Baby shower" className="field" /></div>
        <div><label className="label">Tagline</label><input name="tagline" className="field" /></div>
        <div><label className="label">Order</label><input name="sortOrder" type="number" defaultValue={occasions.length} className="field" /></div>
        <button className="btn-primary">Add</button>
      </form>
    </>
  );
}
