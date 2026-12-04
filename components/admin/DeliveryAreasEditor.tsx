"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { DeliveryArea } from "@/lib/settings";

export default function DeliveryAreasEditor({ initial }: { initial: DeliveryArea[] }) {
  const [rows, setRows] = useState(initial.map((a, i) => ({ ...a, k: i })));
  const [next, setNext] = useState(initial.length);
  const clean = rows.filter((r) => r.name.trim()).map((r) => ({ name: r.name.trim(), fee: Math.max(0, Math.round(r.fee || 0)) }));
  const set = (k: number, patch: Partial<DeliveryArea>) => setRows((rs) => rs.map((r) => (r.k === k ? { ...r, ...patch } : r)));
  return (
    <div>
      <input type="hidden" name="deliveryAreas" value={JSON.stringify(clean)} />
      <div className="overflow-hidden rounded-md border border-forest-900/10">
        <div className="grid grid-cols-[1fr_120px_44px] gap-2 bg-cream-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-forest-900/50">
          <span>Area</span><span>Charge (Rs.)</span><span />
        </div>
        <div className="max-h-[420px] divide-y divide-forest-900/5 overflow-y-auto">
          {rows.map((r) => (
            <div key={r.k} className="grid grid-cols-[1fr_120px_44px] items-center gap-2 px-3 py-2">
              <input value={r.name} onChange={(e) => set(r.k, { name: e.target.value })} className="field py-2" placeholder="Area name" aria-label="Area name" />
              <input type="number" min={0} value={r.fee} onChange={(e) => set(r.k, { fee: Number(e.target.value) })} className="field py-2 text-right" aria-label={`Charge for ${r.name || "area"}`} />
              <button type="button" onClick={() => setRows((rs) => rs.filter((x) => x.k !== r.k))} className="grid h-9 w-9 place-items-center rounded text-forest-900/40 hover:bg-red-50 hover:text-red-700" aria-label="Remove area">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {rows.length === 0 && <p className="px-3 py-5 text-center text-sm text-forest-900/55">No areas yet. Customers can&rsquo;t check out until you add at least one.</p>}
        </div>
      </div>
      <button type="button" onClick={() => { setRows((rs) => [...rs, { name: "", fee: 0, k: next }]); setNext((n) => n + 1); }} className="btn-ghost mt-3 py-2 text-[12px]">
        <Plus className="h-4 w-4" /> Add area
      </button>
      <p className="mt-2 text-xs text-forest-900/45">Customers pick their area at checkout and the charge is added to the order. Set 0 for free delivery.</p>
    </div>
  );
}
