import { db } from "@/lib/db";
import { waLink } from "@/lib/format";
import { WhatsAppIcon } from "@/components/store/icons";
import { PageHead, Stat } from "@/components/admin/ui";
import Broadcast from "./Broadcast";
import { addContact } from "../../actions";

export const metadata = { title: "Customers" };

export default async function Customers() {
  const [contacts, products, banners, thanks] = await Promise.all([
    db.contact.findMany({ orderBy: [{ lastOrder: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }] }),
    db.product.findMany({ where: { active: true }, orderBy: { createdAt: "desc" }, select: { name: true, slug: true, price: true } }),
    db.voucher.findMany({ where: { active: true, forPhone: "" }, orderBy: { createdAt: "desc" }, select: { code: true, kind: true, value: true } }),
    db.voucher.findMany({ where: { active: true, NOT: { forPhone: "" } }, orderBy: { createdAt: "desc" } }),
  ]);
  const waiting = thanks.filter((v) => v.maxUses === 0 || v.uses < v.maxUses);
  const nameOf = (phone: string) => contacts.find((c) => c.phone === phone)?.name || phone;
  const reachable = contacts.filter((c) => !c.optedOut).length;
  const repeat = contacts.filter((c) => c.orders > 1).length;

  return (
    <>
      <PageHead title="Customers" sub="Every number from a website order or an order you log is saved here, ready for sale and new-product messages on WhatsApp." />
      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label="Saved numbers" value={String(contacts.length)} tone="dark" />
        <Stat label="Will get messages" value={String(reachable)} hint={contacts.length - reachable ? `${contacts.length - reachable} asked not to` : undefined} tone="blush" />
        <Stat label="Ordered more than once" value={String(repeat)} tone="sage" />
      </div>

      <Broadcast
        contacts={contacts.map((c) => ({ id: c.id, phone: c.phone, name: c.name, source: c.source, orders: c.orders, optedOut: c.optedOut, lastOrder: c.lastOrder?.toISOString() ?? null }))}
        products={products}
        vouchers={banners}
      />

      {waiting.length > 0 && (
        <div className="card mt-8 p-5">
          <h2 className="font-display text-2xl">Thank-you codes to send</h2>
          <p className="mt-1 text-sm text-forest-900/55">A friend used these customers&rsquo; codes. The code also shows on their order page, but a message is nicer.</p>
          <div className="mt-4 divide-y divide-forest-900/5">
            {waiting.map((v) => (
              <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <div className="font-medium">{nameOf(v.forPhone)} · <span className="tracking-wider">{v.code}</span> · Rs {v.value.toLocaleString("en-US")} off</div>
                  {v.note && <div className="text-sm text-forest-900/55">{v.note}</div>}
                </div>
                <a href={waLink(v.forPhone, `Hi ${nameOf(v.forPhone).split(" ")[0]}! This is The Bouquets 🌸 A friend just ordered with your code, thank you! Here is Rs ${v.value.toLocaleString("en-US")} off your next order: ${v.code}`)}
                  target="_blank" rel="noreferrer" className="btn bg-[#25D366] py-2 text-forest-950 hover:bg-[#2ee073]"><WhatsAppIcon className="h-4 w-4" /> Send</a>
              </div>
            ))}
          </div>
        </div>
      )}

      <form action={addContact} className="card mt-8 grid gap-3 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div className="sm:col-span-3"><h2 className="font-display text-2xl">Add a number yourself</h2></div>
        <div><label className="label">Name</label><input name="name" className="field" placeholder="Customer name" /></div>
        <div><label className="label">WhatsApp number</label><input name="phone" required inputMode="tel" className="field" placeholder="03xx xxxxxxx" /></div>
        <button className="btn-primary">Add</button>
      </form>
    </>
  );
}
