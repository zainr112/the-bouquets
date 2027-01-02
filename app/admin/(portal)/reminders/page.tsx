import { BellRing } from "lucide-react";
import { db } from "@/lib/db";
import { waLink } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { PageHead, Empty } from "@/components/admin/ui";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { WhatsAppIcon } from "@/components/store/icons";
import { markReminderSent, deleteReminder } from "../../actions";
import { daysUntil, isDue, lahoreToday, REMIND_DAYS_BEFORE } from "@/lib/reminders";

export const metadata = { title: { absolute: "Reminders - The Bouquets" } };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayText = (day: string) => `${Number(day.slice(3))} ${MONTHS[Number(day.slice(0, 2)) - 1] ?? ""}`;

export default async function Reminders() {
  const today = lahoreToday();
  const year = today.getUTCFullYear();
  const all = await db.reminder.findMany({ where: { active: true } });
  const rows = all.map((r) => ({ ...r, days: daysUntil(r.day, today) })).sort((a, b) => a.days - b.days);
  const due = rows.filter((r) => isDue(r, today));
  const later = rows.filter((r) => !due.includes(r));
  const msg = (r: (typeof rows)[number]) => {
    const who = r.forWhom ? `${r.forWhom}'s ` : "the ";
    const what = r.occasion === "Other" ? "special day" : r.occasion.toLowerCase();
    return `Hi ${r.name.split(" ")[0]}! This is The Bouquets 🌸 You asked us to remind you: ${who}${what} is on ${dayText(r.day)}${r.days <= 1 ? (r.days === 0 ? " (today!)" : " (tomorrow!)") : ""}. Would you like to send something lovely again? ${SITE_URL}/shop`;
  };
  const row = (r: (typeof rows)[number], isDue: boolean) => (
    <div key={r.id} className="flex flex-col gap-3 p-5 md:flex-row md:items-center">
      <div className="flex-1">
        <div className="font-medium">{r.forWhom ? `${r.forWhom} · ` : ""}{r.occasion} <span className="ml-1 text-forest-900/50">{dayText(r.day)}</span></div>
        <div className="mt-0.5 text-sm text-forest-900/60">{r.name} · {r.phone}{r.orderCode ? ` · from order ${r.orderCode}` : ""}</div>
        <div className="mt-0.5 text-xs text-forest-900/45">{r.days === 0 ? "Today" : r.days === 1 ? "Tomorrow" : `In ${r.days} days`}{r.sentYear === year ? " · sent this year ✓" : ""}</div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <a href={waLink(r.phone, msg(r))} target="_blank" rel="noreferrer" className={`btn py-2 text-xs ${isDue ? "bg-[#25D366] text-forest-950 hover:bg-[#2ee073]" : "btn-ghost"}`}><WhatsAppIcon className="h-3.5 w-3.5" /> Message</a>
        {r.sentYear < year && <form action={markReminderSent.bind(null, r.id)}><button className="btn-ghost py-2 text-xs">Mark sent</button></form>}
        <form action={deleteReminder.bind(null, r.id)}><ConfirmButton message="Delete this reminder?" className="btn py-2 text-xs text-rose-700 hover:bg-blush-200">Delete</ConfirmButton></form>
      </div>
    </div>
  );
  return (
    <>
      <PageHead title="Reminders" sub="Customers who asked to be reminded before a birthday or anniversary. Message them a few days before, then mark it sent." />
      <h2 className="mb-3 flex items-center gap-2 font-display text-2xl"><BellRing className="h-5 w-5" /> Due now</h2>
      <div className="card mb-8 divide-y divide-forest-900/5">{due.length ? due.map((r) => row(r, true)) : <Empty>Nothing due in the next {REMIND_DAYS_BEFORE} days.</Empty>}</div>
      <h2 className="mb-3 font-display text-2xl">Coming up</h2>
      <div className="card divide-y divide-forest-900/5">{later.length ? later.map((r) => row(r, false)) : <Empty>{rows.length ? "Nothing else coming up." : "No reminders yet. Customers add them from their order page."}</Empty>}</div>
    </>
  );
}
