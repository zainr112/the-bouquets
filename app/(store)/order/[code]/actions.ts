"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { saveImage } from "@/lib/uploads";

export type FormState = { ok?: boolean; error?: string };
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const MAX_PHOTO = 8 * 1024 * 1024;

/** A review left from the order page once it is delivered. It waits for approval in the studio. */
export async function leaveReview(code: string, _: FormState, fd: FormData): Promise<FormState> {
  const o = await db.order.findUnique({ where: { code }, select: { id: true, status: true, customerName: true, items: { select: { productId: true } } } });
  if (!o || o.status !== "DELIVERED") return { error: "You can review your order once it has been delivered." };
  if (await db.review.findFirst({ where: { orderId: o.id }, select: { id: true } })) return { error: "You have already reviewed this order. Thank you!" };
  const rating = Math.min(5, Math.max(1, Number(fd.get("rating")) || 0));
  const text = str(fd, "text").slice(0, 800);
  if (!fd.get("rating")) return { error: "Please choose a star rating." };
  if (text.length < 3) return { error: "Please write a few words about your order." };
  const file = fd.get("photo");
  if (file && typeof file !== "string" && file.size > MAX_PHOTO) return { error: "That photo is too large. Please choose one under 8 MB." };
  let photo = "";
  try {
    photo = (await saveImage(file)) ?? "";
  } catch (e) {
    return { error: e instanceof Error ? e.message : "The photo could not be uploaded." };
  }
  const name = (str(fd, "name") || o.customerName.split(" ")[0]).slice(0, 80);
  const when = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "Asia/Karachi" });
  await db.review.create({
    data: { name, rating, text, when, photo, orderId: o.id, productId: o.items.find((i) => i.productId)?.productId ?? null, visible: false },
  });
  revalidatePath(`/order/${code}`);
  return { ok: true };
}

const OCCASIONS = ["Birthday", "Anniversary", "Other"];

/** "Remind me next year": we message them on WhatsApp a few days before the date. */
export async function remindMe(code: string, _: FormState, fd: FormData): Promise<FormState> {
  const o = await db.order.findUnique({ where: { code }, select: { phone: true, customerName: true } });
  if (!o) return { error: "We could not find this order." };
  const occasion = OCCASIONS.includes(str(fd, "occasion")) ? str(fd, "occasion") : "Other";
  const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(str(fd, "date"));
  if (!m) return { error: "Please choose the date." };
  const day = `${m[1]}-${m[2]}`;
  const forWhom = str(fd, "forWhom").slice(0, 60);
  await db.reminder.upsert({
    where: { orderCode_occasion: { orderCode: code, occasion } },
    create: { phone: o.phone, name: o.customerName, occasion, forWhom, day, orderCode: code },
    update: { day, forWhom, active: true },
  });
  return { ok: true };
}
