import "server-only";
import type { Voucher } from "@prisma/client";
import { db } from "@/lib/db";
import { rs } from "@/lib/format";

/** Turns 0300 1234567, +92 300-1234567 or 3001234567 into 923001234567. Returns "" if it can't be a phone number. */
export function normalizePhone(raw: string) {
  let d = String(raw ?? "").replace(/[^0-9]/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = "92" + d.slice(1);
  else if (d.startsWith("3") && d.length === 10) d = "92" + d;
  return d.length >= 11 && d.length <= 15 ? d : "";
}

/** Saves (or refreshes) a customer's number in the contact list. Never throws: an order must not fail because of this. */
export async function saveContact(phone: string, name: string, source: string, isNewOrder = true) {
  const p = normalizePhone(phone);
  if (!p) return;
  try {
    const hit = await db.contact.findUnique({ where: { phone: p } });
    if (hit) {
      await db.contact.update({
        where: { phone: p },
        data: { name: name.trim() || hit.name, ...(isNewOrder ? { orders: { increment: 1 }, lastOrder: new Date() } : {}) },
      });
    } else {
      await db.contact.create({ data: { phone: p, name: name.trim().slice(0, 100), source, orders: isNewOrder ? 1 : 0, lastOrder: isNewOrder ? new Date() : null } });
    }
  } catch (e) {
    console.error("saveContact", e);
  }
}

export const cleanCode = (c: string) => String(c ?? "").toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 30);

export type VoucherResult = { ok: true; code: string; discount: number; label: string } | { ok: false; error: string };

/** Checks a voucher against a subtotal and works out the discount. Does not use it up. */
export function evaluateVoucher(v: Voucher | null, subtotal: number, now = new Date()): VoucherResult {
  if (!v || !v.active) return { ok: false, error: "That code isn't valid." };
  if (v.startsAt && v.startsAt > now) return { ok: false, error: "That code isn't active yet." };
  if (v.endsAt && v.endsAt < now) return { ok: false, error: "That code has expired." };
  if (v.maxUses > 0 && v.uses >= v.maxUses) return { ok: false, error: "That code has been fully used." };
  if (subtotal < v.minOrder) return { ok: false, error: `This code works on orders of ${rs(v.minOrder)} or more.` };
  const raw = v.kind === "FLAT" ? v.value : Math.round((subtotal * Math.min(100, v.value)) / 100);
  const discount = Math.max(0, Math.min(subtotal, raw));
  return { ok: true, code: v.code, discount, label: voucherLabel(v) };
}

export function voucherLabel(v: Pick<Voucher, "kind" | "value">) {
  return v.kind === "FLAT" ? `${rs(v.value)} off` : `${v.value}% off`;
}

export async function findVoucher(code: string) {
  const c = cleanCode(code);
  return c ? db.voucher.findUnique({ where: { code: c } }) : null;
}

/** Counts one use. Returns false if the last use was taken a moment ago by someone else. */
export async function useVoucher(v: Voucher) {
  const r = await db.voucher.updateMany({
    where: { id: v.id, ...(v.maxUses > 0 ? { uses: { lt: v.maxUses } } : {}) },
    data: { uses: { increment: 1 } },
  });
  return r.count > 0;
}

/** Banners that are switched on and inside their dates. */
export async function liveBanners(now = new Date()) {
  const all = await db.banner.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  return all.filter((b) => (!b.startsAt || b.startsAt <= now) && (!b.endsAt || b.endsAt >= now));
}
