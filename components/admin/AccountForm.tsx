import type { BakeryAccount } from "@prisma/client";
import { saveAccount } from "@/app/admin/actions";

export default function AccountForm({ a }: { a?: BakeryAccount }) {
  return (
    <form action={saveAccount} className="grid gap-4 sm:grid-cols-2">
      {a && <input type="hidden" name="id" value={a.id} />}
      <div><label className="label">Bakery name</label><input name="name" defaultValue={a?.name ?? "Cake A Lot"} className="field" /></div>
      <div><label className="label">Branch *</label><input name="branch" required defaultValue={a?.branch} className="field" placeholder="e.g. Gulberg III" /></div>
      <div className="sm:col-span-2"><label className="label">Address</label><input name="address" defaultValue={a?.address} className="field" /></div>
      <div><label className="label">Contact person</label><input name="contactName" defaultValue={a?.contactName} className="field" /></div>
      <div><label className="label">Contact phone</label><input name="contactPhone" defaultValue={a?.contactPhone} className="field" /></div>
      <div><label className="label">Payment terms (days)</label><input name="paymentTerms" type="number" min={0} defaultValue={a?.paymentTerms ?? 15} className="field" /></div>
      <div className="flex flex-col justify-end gap-2 pb-1 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="showOnSite" defaultChecked={a?.showOnSite ?? true} className="h-4 w-4 accent-[#234b37]" /> Show in &ldquo;Find us in store&rdquo; on website</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={a?.active ?? true} className="h-4 w-4 accent-[#234b37]" /> Active</label>
      </div>
      <div className="sm:col-span-2"><button className="btn-primary">{a ? "Save details" : "Create account"}</button></div>
    </form>
  );
}
