import { requireOwner } from "@/lib/auth";
import { db } from "@/lib/db";
import { rs, date, EXPENSE_CATEGORIES, todayISO } from "@/lib/format";
import { PageHead, Empty } from "@/components/admin/ui";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { addExpense, deleteExpense } from "../../../actions";

export default async function Expenses() {
  await requireOwner();
  const expenses = await db.expense.findMany({ orderBy: { date: "desc" }, take: 200 });
  const today = todayISO();
  return (
    <>
      <PageHead title="Expenses" sub="Flowers from the mandi, wrapping paper, riders — log it here to see your real profit." />
      <form action={addExpense} className="card mb-6 grid gap-3 p-5 md:grid-cols-[1fr_140px_150px_1.4fr_auto] md:items-end">
        <div><label className="label">Category</label><select name="category" className="field">{Object.entries(EXPENSE_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div><label className="label">Amount (Rs.)</label><input name="amount" type="number" min={1} required className="field" /></div>
        <div><label className="label">Date</label><input name="date" type="date" defaultValue={today} className="field" /></div>
        <div><label className="label">Note</label><input name="note" className="field" placeholder="e.g. 200 roses, Shadman market" /></div>
        <button className="btn-primary">Add</button>
      </form>
      <div className="card overflow-x-auto">
        {expenses.length === 0 ? <Empty>No expenses logged yet.</Empty> : (
          <table className="w-full min-w-[560px]">
            <thead><tr><th className="th">Date</th><th className="th">Category</th><th className="th">Note</th><th className="th text-right">Amount</th><th className="th" /></tr></thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id} className="hover:bg-cream-50">
                  <td className="td">{date(e.date)}</td>
                  <td className="td">{EXPENSE_CATEGORIES[e.category]}</td>
                  <td className="td text-forest-900/65">{e.note}</td>
                  <td className="td text-right font-medium">{rs(e.amount)}</td>
                  <td className="td text-right"><form action={deleteExpense.bind(null, e.id)}><ConfirmButton message="Delete this expense?" className="text-xs text-rose-700/70 hover:text-rose-700">Remove</ConfirmButton></form></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
