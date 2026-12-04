"use server";
import { db } from "@/lib/db";
import { getSettings, deliveryFee as feeOf } from "@/lib/settings";
import { isCake, CAKE_MESSAGE_MAX } from "@/lib/format";

type Input = {
  items: { id: string; qty: number; message?: string }[];
  customerName: string; phone: string; address: string; area: string;
  deliveryDate: string; cardMessage: string; notes: string;
};

export async function placeOrder(input: Input): Promise<{ ok: true; code: string } | { ok: false; error: string }> {
  const name = input.customerName?.trim();
  const phone = input.phone?.replace(/[^0-9+]/g, "");
  if (!name || !phone || phone.length < 10 || !input.address?.trim()) return { ok: false, error: "Please fill in your name, a valid phone number and the delivery address." };
  if (!input.items?.length) return { ok: false, error: "Your bag is empty." };

  const s = await getSettings();
  const deliveryFee = feeOf(s);

  const products = await db.product.findMany({ where: { id: { in: input.items.map((i) => i.id) }, active: true, inStock: true } });
  const lines = input.items
    .map((i) => ({ p: products.find((p) => p.id === i.id), qty: Math.max(1, Math.min(50, Math.floor(i.qty))), message: String(i.message ?? "").trim().slice(0, CAKE_MESSAGE_MAX) }))
    .filter((l) => l.p);
  if (!lines.length) return { ok: false, error: "These items are no longer available." };

  const subtotal = lines.reduce((n, l) => n + l.p!.price * l.qty, 0);

  let code = "";
  for (let i = 0; i < 10; i++) {
    code = "TB-" + Math.floor(1000 + Math.random() * 9000);
    if (!(await db.order.findUnique({ where: { code } }))) break;
  }

  await db.order.create({
    data: {
      code, customerName: name.slice(0, 100), phone, address: input.address.trim().slice(0, 500), area: input.area.slice(0, 60),
      deliveryDate: input.deliveryDate?.slice(0, 20) ?? "", cardMessage: input.cardMessage?.slice(0, 300) ?? "", notes: input.notes?.slice(0, 1000) ?? "",
      paymentMethod: "BANK",
      subtotal, deliveryFee, total: subtotal + deliveryFee,
      items: { create: lines.map((l) => ({ productId: l.p!.id, name: l.p!.name, price: l.p!.price, quantity: l.qty, message: isCake(l.p!) ? l.message : "" })) },
    },
  });
  return { ok: true, code };
}
