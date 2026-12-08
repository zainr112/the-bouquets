"use server";
import { db } from "@/lib/db";
import { cleanEmail, subscribe } from "@/lib/newsletter";

/** The footer signup box. */
export async function joinNewsletter(email: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!cleanEmail(email)) return { ok: false, error: "That email doesn't look right. Please check it." };
  return (await subscribe(email, "", "Website footer")) ? { ok: true } : { ok: false, error: "Something went wrong. Please try again." };
}

/** The button on the unsubscribe page. */
export async function leaveNewsletter(token: string) {
  if (!/^[a-f0-9]{16,64}$/.test(token)) return false;
  const r = await db.subscriber.updateMany({ where: { token }, data: { active: false } });
  return r.count > 0;
}
