import "server-only";
import { db } from "./db";

/** A tidy, lower-case email, or "" if it doesn't look like one. */
export function cleanEmail(raw: unknown) {
  const e = String(raw ?? "").trim().toLowerCase().slice(0, 200);
  return /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(e) ? e : "";
}

/** Adds someone to the newsletter, or turns them back on if they had left. Never throws. */
export async function subscribe(email: string, name: string, source: string) {
  const e = cleanEmail(email);
  if (!e) return false;
  try {
    await db.subscriber.upsert({
      where: { email: e },
      update: { active: true, ...(name.trim() ? { name: name.trim().slice(0, 100) } : {}) },
      create: { email: e, name: name.trim().slice(0, 100), source, token: crypto.randomUUID().replace(/-/g, "") },
    });
    return true;
  } catch (err) {
    console.error("subscribe", err);
    return false;
  }
}
