import { db } from "@/lib/db";
import { PageHead, Stat, Empty } from "@/components/admin/ui";
import { addSubscriber, deleteSubscriber, toggleSubscriber } from "../../actions";
import { requireUser } from "@/lib/auth";
import CopyEmails from "./CopyEmails";

export const metadata = { title: "Newsletter" };

const fmt = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Karachi" });

export default async function Newsletter() {
  const [subs, user] = await Promise.all([db.subscriber.findMany({ orderBy: { createdAt: "desc" } }), requireUser()]);
  const active = subs.filter((s) => s.active);
  const monthAgo = Date.now() - 30 * 864e5;
  const recent = active.filter((s) => s.createdAt.getTime() > monthAgo).length;

  return (
    <>
      <PageHead title="Newsletter" sub="People who joined from the website footer or ticked the box at checkout. Send them offers and new arrivals by email." />
      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label="Subscribers" value={String(active.length)} tone="dark" />
        <Stat label="Joined in the last 30 days" value={String(recent)} tone="blush" />
        <Stat label="Unsubscribed" value={String(subs.length - active.length)} tone="sage" />
      </div>

      <div className="card mb-8 p-5">
        <h2 className="font-display text-2xl">Send a newsletter</h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-forest-900/70">
          <li>Make a free account at <a href="https://www.brevo.com" target="_blank" rel="noreferrer" className="underline">brevo.com</a> (300 emails a day free).</li>
          <li>Download the list below and import it in Brevo under <b>Contacts → Import contacts</b>.</li>
          <li>Design the email in Brevo under <b>Campaigns</b>, with your photos and a code like BESTIE10, and send it. Brevo adds an unsubscribe link for you.</li>
        </ol>
        <p className="mt-2 text-sm text-forest-900/55">Download a fresh list each time. Brevo remembers who unsubscribed there and won&rsquo;t email them again.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="/admin/newsletter-export" className="btn-primary" download>Download list (CSV)</a>
          <CopyEmails emails={active.map((s) => s.email)} />
        </div>
      </div>

      <div className="card p-5">
        {subs.length === 0 ? (
          <Empty>No subscribers yet. People can join from the bottom of every page on the website, or at checkout.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wider text-forest-900/45">
                <tr><th className="py-2 pr-4 font-medium">Email</th><th className="py-2 pr-4 font-medium">Name</th><th className="py-2 pr-4 font-medium">Joined from</th><th className="py-2 pr-4 font-medium">Date</th><th className="py-2" /></tr>
              </thead>
              <tbody className="divide-y divide-forest-900/5">
                {subs.map((s) => (
                  <tr key={s.id} className={s.active ? "" : "text-forest-900/40"}>
                    <td className="py-2.5 pr-4">{s.email}{!s.active && <span className="ml-2 text-xs">· unsubscribed</span>}</td>
                    <td className="py-2.5 pr-4">{s.name || "—"}</td>
                    <td className="py-2.5 pr-4">{s.source}</td>
                    <td className="py-2.5 pr-4 whitespace-nowrap">{fmt(s.createdAt)}</td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <form action={toggleSubscriber.bind(null, s.id)} className="inline"><button className="rounded-full px-3 py-1.5 text-xs text-forest-900/60 hover:bg-cream-100">{s.active ? "Unsubscribe" : "Add back"}</button></form>
                      {user.role === "OWNER" && <form action={deleteSubscriber.bind(null, s.id)} className="inline"><button className="rounded-full px-3 py-1.5 text-xs text-wine-700/70 hover:bg-cream-100">Delete</button></form>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <form action={addSubscriber} className="card mt-8 grid gap-3 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div className="sm:col-span-3">
          <h2 className="font-display text-2xl">Add someone yourself</h2>
          <p className="mt-1 text-sm text-forest-900/55">Only add people who asked to get your emails.</p>
        </div>
        <div><label className="label">Email</label><input name="email" type="email" required className="field" placeholder="name@example.com" /></div>
        <div><label className="label">Name (optional)</label><input name="name" className="field" /></div>
        <button className="btn-primary">Add</button>
      </form>
    </>
  );
}
