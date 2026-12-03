"use server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession, requireAdmin } from "@/lib/auth";
import { slugify, PRODUCT_TYPES, ORDER_STATUS, EXPENSE_CATEGORIES } from "@/lib/format";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import { DEFAULT_STALL } from "@/lib/stall";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const int = (fd: FormData, k: string) => Math.round(Number(fd.get(k)) || 0);
const dateOr = (v: string, fallback = new Date()) => (v ? new Date(v + "T12:00:00") : fallback);

// ───────── Auth ─────────
export async function login(_: unknown, fd: FormData) {
  const pw = str(fd, "password");
  if (!process.env.ADMIN_PASSWORD || pw !== process.env.ADMIN_PASSWORD) return { error: "That password isn't right." };
  await createSession();
  redirect("/admin");
}
export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

// ───────── Products ─────────
async function saveImage(file: FormDataEntryValue | null) {
  if (!file || typeof file === "string" || file.size === 0) return undefined;
  const ext = (path.extname(file.name) || ".jpg").toLowerCase();
  if (![".jpg", ".jpeg", ".png", ".webp", ".avif"].includes(ext)) throw new Error("Please upload a JPG, PNG or WEBP image.");
  const dir = path.join(process.cwd(), "uploads");
  await mkdir(dir, { recursive: true });
  const name = randomUUID() + ext;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

async function uniqueSlug(base: string, id?: string) {
  let slug = slugify(base) || "product";
  for (let i = 2; ; i++) {
    const hit = await db.product.findUnique({ where: { slug } });
    if (!hit || hit.id === id) return slug;
    slug = `${slugify(base)}-${i}`;
  }
}

export async function saveProduct(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id") || undefined;
  const name = str(fd, "name");
  const type = str(fd, "type");
  if (!name || !PRODUCT_TYPES[type]) throw new Error("Name and type are required.");
  const image = await saveImage(fd.get("image"));
  const occasionIds = fd.getAll("occasions").map(String);
  const compare = int(fd, "comparePrice");
  const data = {
    name,
    slug: await uniqueSlug(str(fd, "slug") || name, id),
    description: str(fd, "description"),
    type,
    price: int(fd, "price"),
    comparePrice: compare > 0 ? compare : null,
    trending: fd.get("trending") === "on",
    active: fd.get("active") === "on",
    inStock: fd.get("inStock") === "on",
    ...(image ? { image } : {}),
    ...(fd.get("removeImage") === "on" && !image ? { image: null } : {}),
  };
  if (id) {
    await db.product.update({ where: { id }, data: { ...data, occasions: { set: occasionIds.map((id) => ({ id })) } } });
  } else {
    await db.product.create({ data: { ...data, occasions: { connect: occasionIds.map((id) => ({ id })) } } });
  }
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function toggleProduct(id: string, field: "trending" | "active" | "inStock") {
  await requireAdmin();
  const p = await db.product.findUniqueOrThrow({ where: { id } });
  await db.product.update({ where: { id }, data: { [field]: !p[field] } });
  revalidatePath("/", "layout");
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  await db.product.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

// ───────── Occasions ─────────
export async function saveOccasion(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const name = str(fd, "name");
  if (!name) return;
  const data = { name, slug: slugify(str(fd, "slug") || name), tagline: str(fd, "tagline"), accent: str(fd, "accent") || "#E9C3C0", sortOrder: int(fd, "sortOrder") };
  if (id) await db.occasion.update({ where: { id }, data });
  else await db.occasion.create({ data });
  revalidatePath("/", "layout");
}
export async function deleteOccasion(id: string) {
  await requireAdmin();
  await db.occasion.delete({ where: { id } });
  revalidatePath("/", "layout");
}

// ───────── Orders ─────────
export async function updateOrder(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const status = str(fd, "status");
  const paymentStatus = str(fd, "paymentStatus");
  const before = await db.order.findUniqueOrThrow({ where: { id }, select: { status: true } });
  await db.order.update({
    where: { id },
    data: {
      ...(ORDER_STATUS[status] ? { status } : {}),
      ...(paymentStatus === "PAID" || paymentStatus === "UNPAID" ? { paymentStatus } : {}),
      notes: str(fd, "notes"),
    },
  });
  revalidatePath("/admin", "layout");
  // Marking an order delivered opens its invoice, ready to send.
  if (status === "DELIVERED" && before.status !== "DELIVERED") redirect(`/admin/orders/${id}/invoice?delivered=1`);
}

export async function createManualOrder(fd: FormData) {
  await requireAdmin();
  const lines = (JSON.parse(str(fd, "lines") || "[]") as { productId: string; name: string; quantity: number; price: number }[])
    .filter((l) => l.name?.trim() && l.quantity > 0)
    .map((l) => ({ productId: l.productId || null, name: l.name.trim().slice(0, 120), quantity: Math.round(l.quantity), price: Math.max(0, Math.round(l.price || 0)) }));
  if (!lines.length) throw new Error("Add at least one item.");
  const ids = lines.flatMap((l) => (l.productId ? [l.productId] : []));
  const known = new Set((await db.product.findMany({ where: { id: { in: ids } }, select: { id: true } })).map((p) => p.id));
  const subtotal = lines.reduce((n, l) => n + l.quantity * l.price, 0);
  const deliveryFee = Math.max(0, int(fd, "deliveryFee"));
  const order = await db.order.create({
    data: {
      code: "TB-" + Math.floor(10000 + Math.random() * 89999),
      customerName: str(fd, "customerName"), phone: str(fd, "phone"), address: str(fd, "address"), area: str(fd, "area"),
      deliveryDate: str(fd, "deliveryDate"), cardMessage: str(fd, "cardMessage"), notes: "Source: " + (str(fd, "source") || "Instagram/WhatsApp") + "\n" + str(fd, "notes"),
      paymentMethod: str(fd, "paymentMethod") === "BANK" ? "BANK" : "COD", paymentStatus: fd.get("paid") === "on" ? "PAID" : "UNPAID",
      status: "CONFIRMED", subtotal, deliveryFee, total: subtotal + deliveryFee,
      items: { create: lines.map((l) => ({ ...l, productId: l.productId && known.has(l.productId) ? l.productId : null })) },
    },
  });
  revalidatePath("/admin", "layout");
  redirect(`/admin/orders/${order.id}/invoice?saved=1`);
}

// ───────── Bakery accounts ─────────
export async function saveAccount(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const data = {
    name: str(fd, "name") || "Cake A Lot", branch: str(fd, "branch"), address: str(fd, "address"),
    contactName: str(fd, "contactName"), contactPhone: str(fd, "contactPhone"), paymentTerms: int(fd, "paymentTerms") || 15,
    showOnSite: fd.get("showOnSite") === "on", active: fd.get("active") === "on",
  };
  const acc = id ? await db.bakeryAccount.update({ where: { id }, data }) : await db.bakeryAccount.create({ data });
  revalidatePath("/", "layout");
  redirect(`/admin/finance/accounts/${acc.id}`);
}

async function nextInvoiceNumber() {
  const last = await db.invoice.findFirst({ orderBy: { createdAt: "desc" } });
  const n = last ? parseInt(last.number.replace(/\D/g, ""), 10) + 1 : 1;
  return "INV-" + String(n).padStart(4, "0");
}

export async function createInvoice(fd: FormData) {
  await requireAdmin();
  const accountId = str(fd, "accountId");
  const acc = await db.bakeryAccount.findUniqueOrThrow({ where: { id: accountId } });
  const lines = (JSON.parse(str(fd, "lines") || "[]") as { productId: string; name: string; quantity: number; unitPrice: number }[])
    .filter((l) => l.name && l.quantity > 0)
    .map((l) => ({ productId: l.productId || null, name: l.name, quantity: Math.round(l.quantity), unitPrice: Math.round(l.unitPrice) }));
  if (!lines.length) throw new Error("Add at least one item.");
  const issue = dateOr(str(fd, "issueDate"));
  const due = new Date(issue);
  due.setDate(due.getDate() + acc.paymentTerms);
  const inv = await db.invoice.create({
    data: {
      number: await nextInvoiceNumber(), accountId, issueDate: issue, dueDate: due, notes: str(fd, "notes"),
      total: lines.reduce((n, l) => n + l.quantity * l.unitPrice, 0),
      items: { create: lines },
    },
  });
  revalidatePath("/admin", "layout");
  redirect(`/admin/finance/invoices/${inv.id}`);
}

export async function deleteInvoice(id: string) {
  await requireAdmin();
  const inv = await db.invoice.delete({ where: { id } });
  revalidatePath("/admin", "layout");
  redirect(`/admin/finance/accounts/${inv.accountId}`);
}

export async function addPayment(fd: FormData) {
  await requireAdmin();
  const amount = int(fd, "amount");
  if (amount <= 0) return;
  await db.payment.create({
    data: {
      accountId: str(fd, "accountId"), invoiceId: str(fd, "invoiceId") || null, amount,
      method: str(fd, "method") || "CASH", reference: str(fd, "reference"), date: dateOr(str(fd, "date")),
    },
  });
  revalidatePath("/admin", "layout");
}

export async function deletePayment(id: string) {
  await requireAdmin();
  await db.payment.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}

export async function addReturn(fd: FormData) {
  await requireAdmin();
  const productId = str(fd, "productId");
  const product = productId ? await db.product.findUnique({ where: { id: productId } }) : null;
  const quantity = int(fd, "quantity");
  if (quantity <= 0) return;
  await db.stockReturn.create({
    data: {
      accountId: str(fd, "accountId"), productId: product?.id ?? null, name: product?.name ?? (str(fd, "name") || "Item"),
      quantity, credit: int(fd, "credit"), reason: str(fd, "reason"), date: dateOr(str(fd, "date")),
    },
  });
  revalidatePath("/admin", "layout");
}

export async function deleteReturn(id: string) {
  await requireAdmin();
  await db.stockReturn.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}

// ───────── Expenses ─────────
export async function addExpense(fd: FormData) {
  await requireAdmin();
  const category = str(fd, "category");
  const amount = int(fd, "amount");
  if (!EXPENSE_CATEGORIES[category] || amount <= 0) return;
  await db.expense.create({ data: { category, amount, note: str(fd, "note"), date: dateOr(str(fd, "date")) } });
  revalidatePath("/admin", "layout");
}
export async function deleteExpense(id: string) {
  await requireAdmin();
  await db.expense.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}

// ───────── Settings ─────────
export async function saveSettings(fd: FormData) {
  await requireAdmin();
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const value = str(fd, key);
    await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  revalidatePath("/", "layout");
}

// ───────── Reviews ─────────
export async function saveReview(fd: FormData) {
  await requireAdmin();
  const name = str(fd, "name");
  const text = str(fd, "text");
  if (!name || !text) return;
  const rating = Math.min(5, Math.max(1, int(fd, "rating") || 5));
  await db.review.create({ data: { name: name.slice(0, 80), text: text.slice(0, 1200), rating, when: str(fd, "when").slice(0, 40), sortOrder: int(fd, "sortOrder") } });
  revalidatePath("/", "layout");
}
export async function toggleReview(id: string) {
  await requireAdmin();
  const r = await db.review.findUniqueOrThrow({ where: { id } });
  await db.review.update({ where: { id }, data: { visible: !r.visible } });
  revalidatePath("/", "layout");
}
export async function deleteReview(id: string) {
  await requireAdmin();
  await db.review.delete({ where: { id } });
  revalidatePath("/", "layout");
}

// ───────── Stall ─────────
export async function saveStall(fd: FormData) {
  await requireAdmin();
  const text = (k: string, max = 80) => str(fd, k).slice(0, max);
  const specials = (JSON.parse(str(fd, "specials") || "[]") as { name: string; price: number }[])
    .filter((x) => x.name?.trim())
    .slice(0, 8)
    .map((x) => ({ name: x.name.trim().slice(0, 60), price: Math.max(0, Math.round(Number(x.price) || 0)) }));
  const shelf = (JSON.parse(str(fd, "shelf") || "[]") as string[]).filter(Boolean).slice(0, 4);
  const config = {
    show: fd.get("show") === "on",
    sign: text("sign") || DEFAULT_STALL.sign,
    tagline: text("tagline"),
    headline: text("headline"),
    headlineAccent: text("headlineAccent"),
    specialsTitle: text("specialsTitle") || DEFAULT_STALL.specialsTitle,
    specials,
    shelf,
    bellText: text("bellText") || DEFAULT_STALL.bellText,
    bellMessage: text("bellMessage", 300),
    linkText: text("linkText"),
  };
  const value = JSON.stringify(config);
  await db.setting.upsert({ where: { key: "stall" }, update: { value }, create: { key: "stall", value } });
  revalidatePath("/", "layout");
  redirect("/admin/stall?saved=1");
}
