import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { SITE_URL } from "@/lib/site";

const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** Active subscribers as a CSV file, ready to import into Brevo or Mailchimp. */
export async function GET() {
  if (!(await currentUser())) return new Response("Please sign in to the admin first.", { status: 401 });
  const subs = await db.subscriber.findMany({ where: { active: true }, orderBy: { createdAt: "asc" } });
  const rows = [["EMAIL", "FIRSTNAME", "SOURCE", "JOINED", "UNSUBSCRIBE_LINK"],
    ...subs.map((s) => [s.email, s.name.split(" ")[0] ?? "", s.source, s.createdAt.toISOString().slice(0, 10), `${SITE_URL}/unsubscribe/${s.token}`])];
  const date = new Date().toISOString().slice(0, 10);
  return new Response("﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="the-bouquets-subscribers-${date}.csv"`, "Cache-Control": "no-store" },
  });
}
