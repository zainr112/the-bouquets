import { deliveryAreas, getSettings } from "@/lib/settings";
import DeliveryAreasEditor from "@/components/admin/DeliveryAreasEditor";
import { PageHead } from "@/components/admin/ui";
import { saveSettings } from "../../actions";
import { requireOwner } from "@/lib/auth";

export default async function SettingsPage() {
  await requireOwner();
  const s = await getSettings();
  const F = ({ k, label, hint, area }: { k: keyof typeof s; label: string; hint?: string; area?: boolean }) => (
    <div>
      <label className="label">{label}</label>
      {area ? <textarea name={k} defaultValue={s[k]} rows={4} className="field" /> : <input name={k} defaultValue={s[k]} className="field" />}
      {hint && <p className="mt-1 text-xs text-forest-900/45">{hint}</p>}
    </div>
  );
  return (
    <>
      <PageHead title="Settings" sub="Store details used across the website, checkout and invoices." />
      <form action={saveSettings} className="card grid max-w-3xl gap-5 p-6 sm:grid-cols-2">
        <F k="whatsapp" label="WhatsApp number" hint="All WhatsApp buttons go here, e.g. 03001234567" />
        <F k="instagram" label="Instagram handle" hint="Without the @" />
        <div className="sm:col-span-2"><F k="announcement" label="Top-bar announcement" /></div>
        <div className="sm:col-span-2"><F k="businessAddress" label="Business address (shown on invoices)" /></div>
        <div className="sm:col-span-2"><F k="bankDetails" label="Bank details" hint="Shown to customers after they order, and on invoices." area /></div>
        <div className="sm:col-span-2 border-t border-forest-900/10 pt-5 font-display text-2xl">Delivery charges by area</div>
        <div className="sm:col-span-2"><DeliveryAreasEditor initial={deliveryAreas(s)} /></div>
        <div className="sm:col-span-2 border-t border-forest-900/10 pt-5 font-display text-2xl">Google reviews</div>
        <div className="sm:col-span-2"><F k="googleReviewsUrl" label="Google Maps link" hint="Open your business on Google Maps, tap Share and paste the link here." /></div>
        <F k="googleRating" label="Star rating" hint="e.g. 4.9" />
        <F k="googleReviewCount" label="Number of reviews" hint="e.g. 230" />
        <div className="sm:col-span-2"><button className="btn-primary">Save settings</button></div>
      </form>
    </>
  );
}
