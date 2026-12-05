import "server-only";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/marketing";

/** How many orders (not cancelled) this phone had placed up to and including `upTo`. Phones are compared after normalising. */
export async function orderNumberFor(phone: string, upTo: Date) {
  const p = normalizePhone(phone);
  if (!p) return 0;
  const rows = await db.order.findMany({
    where: { phone: { contains: p.slice(-4) }, createdAt: { lte: upTo }, status: { not: "CANCELLED" } },
    select: { phone: true },
  });
  return rows.filter((r) => normalizePhone(r.phone) === p).length;
}

/** Where a customer is on their stamp card after their nth order. */
export function stampCard(nth: number, needed: number) {
  if (needed <= 0 || nth <= 0) return null;
  const filled = ((nth - 1) % needed) + 1;
  return { filled, needed, earned: filled === needed };
}

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const DIGITS = "23456789";
const pick = (set: string, n: number) => Array.from({ length: n }, () => set[Math.floor(Math.random() * set.length)]).join("");

/** The customer's refer-a-friend code, made the first time it is asked for. e.g. AYESHA27 */
export async function referralCodeFor(phone: string, name: string) {
  const p = normalizePhone(phone);
  if (!p) return "";
  const c = await db.contact.findUnique({ where: { phone: p } });
  if (!c) return "";
  if (c.referralCode) return c.referralCode;
  const base = (name.split(/\s+/)[0] || "FRIEND").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 7) || "FRIEND";
  for (let i = 0; i < 8; i++) {
    const code = base + pick(DIGITS, i < 4 ? 2 : 3);
    if (await db.voucher.findUnique({ where: { code } })) continue;
    try {
      await db.contact.update({ where: { id: c.id }, data: { referralCode: code } });
      return code;
    } catch {
      /* taken by someone else, try another */
    }
  }
  return "";
}

/** The contact who owns a referral code, if any. */
export function findReferrer(code: string) {
  return code ? db.contact.findUnique({ where: { referralCode: code } }) : null;
}

/** True if this phone has never ordered before, so a friend's code can be used. */
export async function isFirstOrder(phone: string) {
  const p = normalizePhone(phone);
  if (!p) return false;
  return (await orderNumberFor(p, new Date())) === 0;
}

/** Makes a one-use thank-you voucher for the person whose code was used. */
export async function rewardReferrer(referrerPhone: string, amount: number, note: string) {
  for (let i = 0; i < 8; i++) {
    const code = "THANKS" + pick(ALPHA, 2) + pick(DIGITS, 2);
    try {
      return await db.voucher.create({ data: { code, kind: "FLAT", value: amount, maxUses: 1, forPhone: referrerPhone, note: note.slice(0, 200) } });
    } catch {
      /* code clash, try again */
    }
  }
  return null;
}

/** Reward vouchers waiting for this phone. */
export async function rewardsFor(phone: string) {
  const p = normalizePhone(phone);
  if (!p) return [];
  const vs = await db.voucher.findMany({ where: { forPhone: p, active: true }, orderBy: { createdAt: "asc" } });
  return vs.filter((v) => v.maxUses === 0 || v.uses < v.maxUses);
}
