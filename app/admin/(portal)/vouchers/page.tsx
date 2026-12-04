import type { Voucher } from "@prisma/client";
import { db } from "@/lib/db";
import { rs } from "@/lib/format";
import { PageHead, Badge, Empty } from "@/components/admin/ui";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { saveVoucher, deleteVoucher } from "../../actions";

export const metadata = { title: "Vouchers" };

const day = (d: Date | null) => (d ? new Date(d.getTime() + 5 * 3600e3).toISOString().slice(0, 10) : "");

function status(v: Voucher, now: Date) {
  if (!v.active) return { value: "CANCELLED", label: "Off" };
  if (v.endsAt && v.endsAt < now) return { value: "CANCELLED", label: "Expired" };
  if (v.maxUses > 0 && v.uses >= v.maxUses) return { value: "CANCELLED", label: "Used up" };
  if (v.startsAt && v.startsAt > now) return { value: "PREPARING", label: "Scheduled" };
  return { value: "CONFIRMED", label: "Live" };
}

function Fields({ v }: { v?: Voucher }) {
  return (
    <>
      {v && <input type="hidden" name="id" value={v.id} />}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div><label className="label">Code</label><input name="code" required defaultValue={v?.code} placeholder="EID20" className="field uppercase tracking-wider" /></div>
        <div className="grid grid-cols-[1fr_96px] gap-2">
          <div><label className="label">Discount</label>
            <select name="kind" defaultValue={v?.kind ?? "PERCENT"} className="field"><option value="PERCENT">% off</option><option value="FLAT">Rs off</option></select>
          </div>
          <div><label className="label">Amount</label><input name="value" type="number" min={1} required defaultValue={v?.value ?? 10} className="field" /></div>
        </div>
        <div><label className="label">Minimum order (Rs)</label><input name="minOrder" type="number" min={0} defaultValue={v?.minOrder ?? 0} className="field" /></div>
        <div><label className="label">Max uses (0 = no limit)</label><input name="maxUses" type="number" min={0} defaultValue={v?.maxUses ?? 0} className="field" /></div>
        <div><label className="label">Starts (optional)</label><input name="startsAt" type="date" defaultValue={day(v?.startsAt ?? null)} className="field" /></div>
        <div><label className="label">Ends (optional)</label><input name="endsAt" type="date" defaultValue={day(v?.endsAt ?? null)} className="field" /></div>
        <div className="sm:col-span-2"><label className="label">Note for yourself</label><input name="note" defaultValue={v?.note} placeholder="e.g. Instagram giveaway" className="field" /></div>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={v?.active ?? true} className="h-4 w-4 accent-forest-800" /> Customers can use this code</label>
    </>
  );
}

export default async function Vouchers() {
  const now = new Date();
  const vouchers = await db.voucher.findMany({ orderBy: { createdAt: "desc" } });
  const used = await db.order.groupBy({ by: ["voucherCode"], where: { voucherCode: { not: "" }, status: { not: "CANCELLED" } }, _sum: { discount: true } });
  const given = (code: string) => used.find((u) => u.voucherCode === code)?._sum.discount ?? 0;

  return (
    <>
      <PageHead title="Vouchers" sub="Discount codes customers type at checkout. You can also apply one when you log an order yourself." />

      <form action={saveVoucher} className="card mb-10 p-5">
        <h2 className="mb-4 font-display text-2xl">New voucher</h2>
        <Fields />
        <button className="btn-primary mt-4">Create voucher</button>
      </form>

      {vouchers.length === 0 ? <div className="card"><Empty>No vouchers yet.</Empty></div> : (
        <div className="space-y-3">
          {vouchers.map((v) => {
            const st = status(v, now);
            return (
              <details key={v.id} className="card group p-0">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 p-4">
                  <span className="rounded-lg border border-dashed border-forest-900/40 bg-blush-100 px-3 py-1 font-mono text-[15px] font-semibold tracking-wider">{v.code}</span>
                  <span className="font-medium">{v.kind === "FLAT" ? `${rs(v.value)} off` : `${v.value}% off`}</span>
                  {v.minOrder > 0 && <span className="text-sm text-forest-900/55">on {rs(v.minOrder)}+</span>}
                  <Badge value={st.value} label={st.label} />
                  <span className="ml-auto text-sm text-forest-900/55">
                    Used {v.uses}{v.maxUses ? ` of ${v.maxUses}` : ""} times · {rs(given(v.code))} given
                  </span>
                </summary>
                <div className="border-t border-forest-900/10 p-4">
                  <form action={saveVoucher}>
                    <Fields v={v} />
                    <button className="btn-primary mt-4">Save</button>
                  </form>
                  <form action={deleteVoucher.bind(null, v.id)} className="mt-3">
                    <ConfirmButton message={`Delete voucher ${v.code}? Orders that used it keep their discount.`} className="btn text-sm text-rose-700 hover:bg-blush-200">Delete voucher</ConfirmButton>
                  </form>
                </div>
              </details>
            );
          })}
        </div>
      )}
    </>
  );
}
