import { PageHead } from "@/components/admin/ui";
import { LAHORE_AREAS } from "@/lib/format";
import { createManualOrder } from "../../../actions";

export default function NewOrder() {
  return (
    <>
      <PageHead title="Log an order" sub="For orders that came in on Instagram, WhatsApp or by phone — so all your sales are in one place." />
      <form action={createManualOrder} className="card grid max-w-3xl gap-4 p-6 sm:grid-cols-2">
        <div><label className="label">Customer name *</label><input name="customerName" required className="field" /></div>
        <div><label className="label">Phone *</label><input name="phone" required className="field" /></div>
        <div className="sm:col-span-2"><label className="label">What did they order? *</label><input name="item" required className="field" placeholder="e.g. Custom money bouquet + bento cake" /></div>
        <div><label className="label">Total (Rs.) *</label><input name="total" type="number" required min={0} className="field" /></div>
        <div><label className="label">Came from</label><select name="source" className="field"><option>Instagram</option><option>WhatsApp</option><option>Phone call</option><option>Walk-in</option></select></div>
        <div className="sm:col-span-2"><label className="label">Address</label><textarea name="address" className="field" rows={2} /></div>
        <div><label className="label">Area</label><select name="area" className="field"><option value="">—</option>{LAHORE_AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
        <div><label className="label">Delivery date</label><input type="date" name="deliveryDate" className="field" /></div>
        <div><label className="label">Payment</label><select name="paymentMethod" className="field"><option value="COD">Cash on delivery</option><option value="BANK">Bank transfer</option></select></div>
        <div><label className="label">Card message</label><input name="cardMessage" className="field" /></div>
        <div className="sm:col-span-2"><label className="label">Notes</label><textarea name="notes" className="field" rows={3} /></div>
        <div className="sm:col-span-2"><button className="btn-primary">Save order</button></div>
      </form>
    </>
  );
}
