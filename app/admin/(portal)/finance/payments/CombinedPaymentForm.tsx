"use client";
import { useActionState, useMemo, useState } from "react";
import { rs } from "@/lib/format";
import { allocate, type OpenInvoice } from "@/lib/allocate";
import { addCombinedPayment } from "@/app/admin/actions";

type Account = { id: string; name: string; branch: string };

export default function CombinedPaymentForm({ accounts, invoices, today }: { accounts: Account[]; invoices: OpenInvoice[]; today: string }) {
  const [state, action, pending] = useActionState(addCombinedPayment, null);
  const owed = (id: string) => invoices.filter((i) => i.accountId === id).reduce((n, i) => n + i.outstanding, 0);
  const [selected, setSelected] = useState<string[]>(() => { const owing = accounts.filter((a) => owed(a.id) > 0).map((a) => a.id); return owing.length ? owing : accounts.map((a) => a.id); });
  const [amount, setAmount] = useState(0);
  const parts = useMemo(() => allocate(amount, invoices, selected), [amount, invoices, selected]);
  const totalOwed = selected.reduce((n, id) => n + owed(id), 0);
  const name = (id: string) => { const a = accounts.find((x) => x.id === id); return a ? `${a.name} · ${a.branch}` : ""; };
  const byAccount = selected.map((id) => ({ id, amount: parts.filter((p) => p.accountId === id).reduce((n, p) => n + p.amount, 0) })).filter((x) => x.amount > 0);
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      {selected.map((id) => <input key={id} type="hidden" name="accountIds" value={id} />)}
      <div className="card space-y-4 p-6">
        <h2 className="font-display text-2xl">Payment details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Amount received (Rs.)</label><input name="amount" type="number" min={1} required className="field" value={amount || ""} onChange={(e) => setAmount(Number(e.target.value))} /></div>
          <div><label className="label">Date</label><input name="date" type="date" defaultValue={today} className="field" /></div>
          <div><label className="label">Method</label><select name="method" defaultValue="BANK" className="field"><option value="BANK">Bank transfer</option><option value="CASH">Cash</option><option value="CHEQUE">Cheque</option></select></div>
          <div><label className="label">Reference</label><input name="reference" className="field" placeholder="Transaction ID, cheque no." /></div>
          <div className="sm:col-span-2"><label className="label">Note</label><input name="note" className="field" placeholder="e.g. Cake A Lot head office, March settlement" /></div>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="label mb-0">Covers these bakeries</span>
            <button type="button" className="text-xs text-forest-700 hover:underline" onClick={() => setSelected(selected.length === accounts.length ? [] : accounts.map((a) => a.id))}>
              {selected.length === accounts.length ? "Clear all" : "Select all"}
            </button>
          </div>
          <div className="divide-y divide-forest-900/5 rounded-md border border-forest-900/10">
            {accounts.map((a) => (
              <label key={a.id} className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm">
                <input type="checkbox" checked={selected.includes(a.id)} onChange={() => toggle(a.id)} className="h-4 w-4 accent-forest-800" />
                <span className="flex-1">{a.name} · {a.branch}</span>
                <span className="tabular-nums text-forest-900/55">{rs(owed(a.id))} owed</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="card h-fit space-y-4 p-6 lg:sticky lg:top-6">
        <h2 className="font-display text-2xl">How it will be split</h2>
        <div className="flex justify-between text-sm"><span className="text-forest-900/60">Owed by selected bakeries</span><span className="tabular-nums">{rs(totalOwed)}</span></div>
        {amount > 0 ? (
          <>
            <table className="w-full text-sm">
              <tbody>
                {byAccount.map((x) => (
                  <tr key={x.id} className="border-t border-forest-900/5"><td className="py-2 pr-3">{name(x.id)}</td><td className="py-2 text-right tabular-nums">{rs(x.amount)}</td></tr>
                ))}
              </tbody>
            </table>
            <details className="text-sm">
              <summary className="cursor-pointer text-forest-700">Invoice by invoice</summary>
              <ul className="mt-2 space-y-1 text-forest-900/70">
                {parts.map((p, i) => <li key={i} className="flex justify-between"><span>{p.invoiceNumber ?? "On account"} · {name(p.accountId)}</span><span className="tabular-nums">{rs(p.amount)}</span></li>)}
              </ul>
            </details>
            {amount > totalOwed && selected.length > 0 && (
              <p className="rounded-md bg-cream-50 px-3 py-2 text-xs text-forest-900/65">{rs(amount - totalOwed)} more than what is owed. It will be kept as credit on {name(selected[0])}.</p>
            )}
          </>
        ) : <p className="text-sm text-forest-900/50">Enter an amount to see the split.</p>}
        {state && "error" in state && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
        {state && "ok" in state && <p className="text-sm text-forest-700" role="status">{state.ok}</p>}
        <button disabled={pending || amount <= 0 || !selected.length} className="btn-primary w-full">Record payment</button>
      </div>
    </form>
  );
}
