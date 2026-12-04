import type { Banner } from "@prisma/client";
import { db } from "@/lib/db";
import { PageHead, Badge, Empty } from "@/components/admin/ui";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { BannerCard, BANNER_THEMES } from "@/components/store/SaleBanner";
import { saveBanner, deleteBanner } from "../../actions";

export const metadata = { title: "Sale banners" };

const day = (d: Date | null) => (d ? new Date(d.getTime() + 5 * 3600e3).toISOString().slice(0, 10) : "");

function status(b: Banner, now: Date) {
  if (!b.active) return { value: "CANCELLED", label: "Off" };
  if (b.endsAt && b.endsAt < now) return { value: "CANCELLED", label: "Ended" };
  if (b.startsAt && b.startsAt > now) return { value: "PREPARING", label: "Scheduled" };
  return { value: "CONFIRMED", label: "Showing now" };
}

function Fields({ b, codes }: { b?: Banner; codes: string[] }) {
  return (
    <>
      {b && <input type="hidden" name="id" value={b.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label">Headline</label><input name="title" required maxLength={80} defaultValue={b?.title} placeholder="Eid Sale is here" className="field" /></div>
        <div><label className="label">Small line (optional)</label><input name="subtitle" maxLength={160} defaultValue={b?.subtitle} placeholder="20% off every bouquet till Sunday" className="field" /></div>
        <div>
          <label className="label">Voucher code to show (optional)</label>
          <input name="code" list="voucher-codes" defaultValue={b?.code} placeholder="EID20" className="field uppercase tracking-wider" />
          <datalist id="voucher-codes">{codes.map((c) => <option key={c} value={c} />)}</datalist>
        </div>
        <div><label className="label">Opens this page when tapped</label><input name="link" defaultValue={b?.link ?? "/shop"} placeholder="/shop or /trending" className="field" /></div>
        <div>
          <label className="label">Colour</label>
          <select name="theme" defaultValue={b?.theme ?? "blush"} className="field">
            {Object.entries(BANNER_THEMES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div><label className="label">Starts (optional)</label><input name="startsAt" type="date" defaultValue={day(b?.startsAt ?? null)} className="field" /></div>
          <div><label className="label">Ends (optional)</label><input name="endsAt" type="date" defaultValue={day(b?.endsAt ?? null)} className="field" /></div>
        </div>
        <div><label className="label">Order (if several are on)</label><input name="sortOrder" type="number" defaultValue={b?.sortOrder ?? 0} className="field" /></div>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={b?.active ?? true} className="h-4 w-4 accent-forest-800" /> Show on the website</label>
    </>
  );
}

export default async function Banners() {
  const now = new Date();
  const [banners, vouchers] = await Promise.all([
    db.banner.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
    db.voucher.findMany({ where: { active: true }, select: { code: true } }),
  ]);
  const codes = vouchers.map((v) => v.code);

  return (
    <>
      <PageHead title="Sale banners" sub="A cute strip across the top of every store page. Turn one on for a sale and off when it's over, or give it dates and it switches itself." />

      <form action={saveBanner} className="card mb-10 p-5">
        <h2 className="mb-1 font-display text-2xl">New banner</h2>
        <p className="mb-4 text-sm text-forest-900/55">Tip: make a voucher first, then put its code here so customers can copy it with one tap.</p>
        <Fields codes={codes} />
        <button className="btn-primary mt-4">Create banner</button>
      </form>

      {banners.length === 0 ? <div className="card"><Empty>No banners yet.</Empty></div> : (
        <div className="space-y-4">
          {banners.map((b) => {
            const st = status(b, now);
            return (
              <div key={b.id} className="card overflow-hidden p-0">
                <div className="pointer-events-none"><BannerCard b={b} preview /></div>
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 text-sm">
                    <Badge value={st.value} label={st.label} />
                    {(b.startsAt || b.endsAt) && <span className="text-forest-900/55">{day(b.startsAt) || "now"} → {day(b.endsAt) || "until you turn it off"}</span>}
                    <span className="ml-auto text-forest-700 underline underline-offset-4">Edit</span>
                  </summary>
                  <div className="border-t border-forest-900/10 p-4">
                    <form action={saveBanner}>
                      <Fields b={b} codes={codes} />
                      <button className="btn-primary mt-4">Save</button>
                    </form>
                    <form action={deleteBanner.bind(null, b.id)} className="mt-3">
                      <ConfirmButton message="Delete this banner?" className="btn text-sm text-rose-700 hover:bg-blush-200">Delete banner</ConfirmButton>
                    </form>
                  </div>
                </details>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
