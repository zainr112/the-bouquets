"use server";
import { db } from "@/lib/db";
import { getSettings, deliveryFee as feeOf, rewards } from "@/lib/settings";
import { noteFor, CAKE_MESSAGE_MAX, cleanFavourChoice, defaultFavourChoice, favourChoiceText, fitQty, isFavour, FAVOUR_MIN, FAVOUR_MAX } from "@/lib/format";
import { cleanCode, evaluateVoucher, findVoucher, normalizePhone, saveContact, useVoucher, type VoucherResult } from "@/lib/marketing";
import { findReferrer, isFirstOrder, referralCodeFor, rewardReferrer } from "@/lib/rewards";
import { DELIVERY_WINDOWS, earliestDate, methodsFor, parseCutoff, payOptions, PAY_LABEL } from "@/lib/order-options";

type Input = {
  items: { id: string; qty: number; message?: string; options?: unknown }[];
  customerName: string; phone: string; address: string; area: string;
  deliveryDate: string; deliveryWindow?: string; cardMessage: string; notes: string;
  paymentMethod?: string;
  voucher?: string;
  secretSender?: boolean;
};

/** What the shop sees on an order line: a favour's event, design, colour, size and add-on, then the words to print. */
function lineNote(l: { p: { type: string; name: string; slug: string } | undefined; message: string; options: ReturnType<typeof cleanFavourChoice> }) {
  if (!l.p || !noteFor(l.p)) return "";
  if (!isFavour(l.p)) return l.message;
  const choice = l.options ?? defaultFavourChoice(l.p.slug);
  return [favourChoiceText(choice), l.message].filter(Boolean).join(" · ");
}

/** A friend's refer-a-friend code, worked out like a voucher. */
async function referralDiscount(code: string, subtotal: number) {
  const amount = rewards(await getSettings()).referral;
  const c = cleanCode(code);
  const referrer = amount > 0 && c ? await findReferrer(c) : null;
  if (!referrer) return null;
  return { referrer, code: c, discount: Math.min(subtotal, amount), label: `friend's code, Rs ${amount.toLocaleString("en-US")} off` };
}

/** Live check for the voucher box at checkout. The subtotal is worked out again from the database. */
export async function checkVoucher(code: string, items: { id: string; qty: number }[]): Promise<VoucherResult> {
  const products = await db.product.findMany({ where: { id: { in: items.map((i) => i.id) }, active: true }, select: { id: true, price: true, type: true } });
  const subtotal = items.reduce((n, i) => { const p = products.find((x) => x.id === i.id); return n + (p ? p.price * fitQty(p, i.qty) : 0); }, 0);
  const v = await findVoucher(code);
  if (!v) {
    const r = await referralDiscount(code, subtotal);
    if (r) return { ok: true, code: r.code, discount: r.discount, label: r.label };
  }
  return evaluateVoucher(v, subtotal);
}

export async function placeOrder(input: Input): Promise<{ ok: true; code: string } | { ok: false; error: string }> {
  const name = input.customerName?.trim();
  const phone = input.phone?.replace(/[^0-9+]/g, "");
  if (!name || !phone || phone.length < 10 || !input.address?.trim()) return { ok: false, error: "Please fill in your name, a valid phone number and the delivery address." };
  if (!input.items?.length) return { ok: false, error: "Your bag is empty." };

  const s = await getSettings();
  const deliveryFee = feeOf(s);

  // A delivery date is required, from today (or tomorrow once the same-day cutoff has passed, in Lahore time).
  const deliveryDate = String(input.deliveryDate ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate)) return { ok: false, error: "Please choose a delivery date." };
  const earliest = earliestDate(parseCutoff(s.sameDayCutoff));
  if (deliveryDate < earliest) return { ok: false, error: "That delivery date has passed for same-day orders. Please choose a later date." };
  const deliveryWindow = (DELIVERY_WINDOWS as readonly string[]).includes(input.deliveryWindow ?? "") ? input.deliveryWindow! : "";
  if (!deliveryWindow) return { ok: false, error: "Please choose a time of day for the delivery." };

  const products = await db.product.findMany({ where: { id: { in: input.items.map((i) => i.id) }, active: true, inStock: true } });
  const lines = input.items
    .map((i) => ({ p: products.find((p) => p.id === i.id), asked: Math.floor(Number(i.qty) || 0), options: cleanFavourChoice(i.options, products.find((p) => p.id === i.id)?.slug), message: String(i.message ?? "").trim().slice(0, CAKE_MESSAGE_MAX) }))
    .filter((l) => l.p)
    .map((l) => ({ ...l, qty: fitQty(l.p!, l.asked) }));
  if (!lines.length) return { ok: false, error: "These items are no longer available." };
  // Favours are made from 10 pieces up; never charge for more than the customer chose.
  const short = lines.find((l) => isFavour(l.p!) && (l.asked < FAVOUR_MIN || l.asked > FAVOUR_MAX));
  if (short) return { ok: false, error: `${short.p!.name} can be ordered from ${FAVOUR_MIN} to ${FAVOUR_MAX} pieces. Please change the quantity in your bag.` };

  const subtotal = lines.reduce((n, l) => n + l.p!.price * l.qty, 0);

  let discount = 0, voucherCode = "", referralCode = "";
  let referrer: { phone: string } | null = null;
  let toUse: NonNullable<Awaited<ReturnType<typeof findVoucher>>> | null = null;
  const ref = input.voucher?.trim() && !(await findVoucher(input.voucher)) ? await referralDiscount(input.voucher, subtotal) : null;
  if (ref) {
    if (ref.referrer.phone === normalizePhone(phone)) return { ok: false, error: "That's your own friend code. Share it with friends instead! Remove it to place the order." };
    if (!(await isFirstOrder(phone))) return { ok: false, error: "Friend codes work on a first order only. Remove it to place the order without it." };
    discount = ref.discount; referralCode = ref.code; referrer = ref.referrer;
  } else if (input.voucher?.trim()) {
    const v = await findVoucher(input.voucher);
    if (v?.forPhone && v.forPhone !== normalizePhone(phone)) return { ok: false, error: "This reward code belongs to another customer. Remove it to place the order without it." };
    const r = evaluateVoucher(v, subtotal);
    if (!r.ok || !v) return { ok: false, error: r.ok ? "That code isn't valid." : r.error + " Remove it to place the order without it." };
    discount = r.discount; voucherCode = r.code; toUse = v;
  }

  // Only the methods switched on in Settings; cash on delivery only up to its limit.
  const total = subtotal - discount + deliveryFee;
  const allowed = methodsFor(payOptions(s), total);
  const paymentMethod = allowed.find((m) => m === input.paymentMethod) ?? "BANK";
  if (input.paymentMethod && input.paymentMethod !== paymentMethod) return { ok: false, error: `${PAY_LABEL[input.paymentMethod] ?? "That payment method"} isn't available for this order. Please choose another way to pay.` };
  // Use up the voucher only once nothing else can stop the order.
  if (toUse && !(await useVoucher(toUse))) return { ok: false, error: "That code has just been fully used. Remove it to place the order without it." };

  let code = "";
  for (let i = 0; i < 10; i++) {
    code = "TB-" + Math.floor(1000 + Math.random() * 9000);
    if (!(await db.order.findUnique({ where: { code } }))) break;
  }

  await db.order.create({
    data: {
      code, customerName: name.slice(0, 100), phone, address: input.address.trim().slice(0, 500), area: input.area.slice(0, 60),
      // The time of day has no column of its own, so it leads the notes the shop sees on the order.
      deliveryDate, cardMessage: input.cardMessage?.trim().slice(0, 220) ?? "", // CARD_MAX in GiftCard
      notes: [`Delivery time: ${deliveryWindow}`, input.notes?.trim().slice(0, 1000) ?? ""].filter(Boolean).join("\n"),
      paymentMethod,
      subtotal, voucherCode, discount, deliveryFee, referralCode, secretSender: !!input.secretSender, total,
      items: { create: lines.map((l) => ({ productId: l.p!.id, name: l.p!.name, price: l.p!.price, quantity: l.qty, message: lineNote(l) })) },
    },
  });
  await saveContact(phone, name, "Website order");
  await referralCodeFor(phone, name);
  if (referrer) await rewardReferrer(referrer.phone, rewards(s).referral, `${name} used your friend code on order ${code}`);
  return { ok: true, code };
}
