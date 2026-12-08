import { getSettings } from "@/lib/settings";
import { PageHead } from "@/components/admin/ui";
import { saveSettings, sendTestAlert } from "../../actions";
import { requireOwner } from "@/lib/auth";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ test?: string; why?: string }> }) {
  await requireOwner();
  const { test, why } = await searchParams;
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
        <div className="sm:col-span-2 border-t border-forest-900/10 pt-5 font-display text-2xl">Delivery</div>
        <F k="flatDeliveryFee" label="Delivery charge (Rs.)" hint="One charge for anywhere in Lahore. Leave empty for Rs. 500." />
        <div className="sm:col-span-2 border-t border-forest-900/10 pt-5 font-display text-2xl">Google reviews</div>
        <div className="sm:col-span-2"><F k="googleReviewsUrl" label="Google Maps link" hint="Open your business on Google Maps, tap Share and paste the link here." /></div>
        <F k="googleRating" label="Star rating" hint="e.g. 4.9" />
        <F k="googleReviewCount" label="Number of reviews" hint="e.g. 230" />
        <div className="sm:col-span-2 border-t border-forest-900/10 pt-5 font-display text-2xl">Rewards</div>
        <F k="stampsNeeded" label="Phool stamps for a reward" hint="Every this many orders gets the reward. 0 turns stamps off." />
        <F k="stampReward" label="Stamp reward" hint="e.g. a free mini bouquet" />
        <F k="referralAmount" label="Refer a friend (Rs.)" hint="The friend gets this off their first order and the sharer gets a code for the same. 0 turns it off." />
        <div id="alerts" className="sm:col-span-2 scroll-mt-24 border-t border-forest-900/10 pt-5 font-display text-2xl">Order alerts</div>
        <div className="sm:col-span-2"><F k="orderAlertEmail" label="Email me new orders at" hint="Every website order is emailed here straight away. Add more than one address with commas. Leave empty to turn alerts off." /></div>
        <div className="sm:col-span-2"><button className="btn-primary">Save settings</button></div>
      </form>
      <form action={sendTestAlert} className="card mt-5 flex max-w-3xl flex-wrap items-center justify-between gap-4 p-6">
        <div className="max-w-lg">
          <div className="font-display text-xl">Check the alerts work</div>
          <p className="mt-1 text-sm text-forest-900/60">Save your email above first. Alerts are sent through Brevo from orders@thebouquets.store, so the Brevo key must be saved in Cloudflare and the domain checked in Brevo.</p>
          {test === "ok" && <p role="status" className="mt-2 text-sm font-medium text-forest-700">Sent! Check your inbox (and the spam folder, the first time).</p>}
          {test === "none" && <p role="alert" className="mt-2 text-sm font-medium text-wine-700">Add an email address above and save first.</p>}
          {test === "fail" && <p role="alert" className="mt-2 text-sm font-medium text-wine-700">It didn&rsquo;t send. {why}</p>}
        </div>
        <button className="btn border border-forest-900/25 hover:border-forest-900/60">Send a test alert</button>
      </form>
    </>
  );
}
