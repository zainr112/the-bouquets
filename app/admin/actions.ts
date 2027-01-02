"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { saveImage, deleteImage } from "@/lib/uploads";
import { createSession, destroySession, requireAdmin, requireOwner, requireUser } from "@/lib/auth";
import { secret } from "@/lib/secrets";
import { hashPassword, verifyPassword, PASSWORD_MIN } from "@/lib/password";
import { slugify, PRODUCT_TYPES, ORDER_STATUS, EXPENSE_CATEGORIES, CAKE_MESSAGE_MAX } from "@/lib/format";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import { trendingOrder, saveTrendingOrder, sortByOrder } from "@/lib/trending";
import { allocate } from "@/lib/allocate";
import { openBalances, stockAtBranch } from "@/lib/finance";
import { DEFAULT_STALL } from "@/lib/stall";
import { THEME_CHOICES } from "@/lib/seasons";
import { markTimes } from "@/lib/tracking";
import { cleanCode, evaluateVoucher, findVoucher, normalizePhone, saveContact, useVoucher } from "@/lib/marketing";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const int = (fd: FormData, k: string) => Math.round(Number(fd.get(k)) || 0);
const dateOr = (v: string, fallback = new Date()) => (v ? new Date(v + "T12:00:00") : fallback);

// ───────── Auth ─────────
export async function login(_: unknown, fd: FormData) {
  const username = str(fd, "username").toLowerCase();
  const pw = String(fd.get("password") ?? "");
  if (!username || !pw) return { error: "Enter your username and password." };
  const nUsers = await db.user.count();
  if (nUsers === 0) {
    // First sign-in: the ADMIN_PASSWORD secret creates the first owner account.
    const bootstrap = secret("ADMIN_PASSWORD");
    if (!bootstrap || pw !== bootstrap) return { error: "Username or password isn't right." };
    const user = await db.user.create({ data: { name: username, username, role: "OWNER", passwordHash: await hashPassword(pw) } });
    await createSession(user);
    redirect("/admin/account?welcome=1");
  }
  const user = await db.user.findUnique({ where: { username } });
  if (!user || !user.active || !(await verifyPassword(pw, user.passwordHash))) return { error: "Username or password isn't right." };
  await createSession(user);
  redirect("/admin");
}
export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

// ───────── Products ─────────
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

/** Moves a trending product one place up or down, or to the top, in the order the store shows them. */
/** Puts a trending product at the given place in the list (1 is first); the others move along. */
export async function setTrendingPosition(id: string, fd: FormData) {
  await requireAdmin();
  const pos = Math.floor(Number(fd.get("pos")));
  if (!Number.isFinite(pos) || pos < 1) return;
  const rows = await db.product.findMany({ where: { trending: true }, select: { id: true }, orderBy: { updatedAt: "desc" } });
  const ids = sortByOrder(rows, await trendingOrder()).map((r) => r.id);
  const i = ids.indexOf(id);
  if (i < 0) return;
  ids.splice(i, 1);
  ids.splice(Math.min(ids.length, pos - 1), 0, id);
  await saveTrendingOrder(ids);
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
  const before = await db.order.findUniqueOrThrow({ where: { id }, select: { status: true, statusTimes: true, code: true } });
  await db.order.update({
    where: { id },
    data: {
      ...(ORDER_STATUS[status] ? { status, statusTimes: markTimes(before.statusTimes, status) } : {}),
      ...(paymentStatus === "PAID" || paymentStatus === "UNPAID" ? { paymentStatus } : {}),
      notes: str(fd, "notes"),
    },
  });
  revalidatePath("/admin", "layout");
  revalidatePath(`/order/${before.code}`);
  // Marking an order delivered opens its invoice, ready to send.
  if (status === "DELIVERED" && before.status !== "DELIVERED") redirect(`/admin/orders/${id}/invoice?delivered=1`);
}

/** The photo of the order taken before it leaves; the customer sees it on their tracking page. */
export async function setReadyPhoto(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const o = await db.order.findUniqueOrThrow({ where: { id }, select: { readyPhoto: true, code: true } });
  const image = fd.get("remove") ? "" : await saveImage(fd.get("photo"));
  if (image === undefined) return;
  await db.order.update({ where: { id }, data: { readyPhoto: image } });
  if (o.readyPhoto) await deleteImage(o.readyPhoto);
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath(`/order/${o.code}`);
}

export async function createManualOrder(fd: FormData) {
  await requireAdmin();
  const lines = orderLines(fd);
  if (!lines.length) throw new Error("Add at least one item.");
  const ids = lines.flatMap((l) => (l.productId ? [l.productId] : []));
  const known = new Set((await db.product.findMany({ where: { id: { in: ids } }, select: { id: true } })).map((p) => p.id));
  const subtotal = lines.reduce((n, l) => n + l.quantity * l.price, 0);
  const deliveryFee = Math.max(0, int(fd, "deliveryFee"));
  const discount = Math.min(subtotal, Math.max(0, int(fd, "discount")));
  const voucherCode = cleanCode(str(fd, "voucherCode"));
  if (voucherCode) { const v = await findVoucher(voucherCode); if (v) await useVoucher(v); }
  const order = await db.order.create({
    data: {
      code: "TB-" + Math.floor(10000 + Math.random() * 89999),
      customerName: str(fd, "customerName"), phone: str(fd, "phone"), address: str(fd, "address"), area: str(fd, "area"),
      deliveryDate: str(fd, "deliveryDate"), cardMessage: str(fd, "cardMessage"), notes: "Source: " + (str(fd, "source") || "Instagram/WhatsApp") + "\n" + str(fd, "notes"),
      paymentMethod: "BANK", paymentStatus: fd.get("paid") === "on" ? "PAID" : "UNPAID",
      status: "CONFIRMED", subtotal, voucherCode, discount, deliveryFee, total: subtotal - discount + deliveryFee,
      items: { create: lines.map((l) => ({ ...l, productId: l.productId && known.has(l.productId) ? l.productId : null })) },
    },
  });
  await saveContact(str(fd, "phone"), str(fd, "customerName"), "Manual order");
  revalidatePath("/admin", "layout");
  redirect(`/admin/orders/${order.id}/invoice?saved=1`);
}

function orderLines(fd: FormData) {
  return (JSON.parse(str(fd, "lines") || "[]") as { productId: string; name: string; quantity: number; price: number; message?: string }[])
    .filter((l) => l.name?.trim() && l.quantity > 0)
    .map((l) => ({
      productId: l.productId || null, name: l.name.trim().slice(0, 120), quantity: Math.round(l.quantity), price: Math.max(0, Math.round(l.price || 0)),
      message: String(l.message ?? "").trim().slice(0, CAKE_MESSAGE_MAX),
    }));
}

export async function editOrder(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const lines = orderLines(fd);
  if (!lines.length) throw new Error("Add at least one item.");
  const ids = lines.flatMap((l) => (l.productId ? [l.productId] : []));
  const known = new Set((await db.product.findMany({ where: { id: { in: ids } }, select: { id: true } })).map((p) => p.id));
  const subtotal = lines.reduce((n, l) => n + l.quantity * l.price, 0);
  const deliveryFee = Math.max(0, int(fd, "deliveryFee"));
  const discount = Math.min(subtotal, Math.max(0, int(fd, "discount")));
  await db.orderItem.deleteMany({ where: { orderId: id } });
  await db.order.update({
    where: { id },
    data: {
      customerName: str(fd, "customerName"), phone: str(fd, "phone"), address: str(fd, "address"), area: str(fd, "area"),
      deliveryDate: str(fd, "deliveryDate"), cardMessage: str(fd, "cardMessage"), notes: str(fd, "notes"),
      paymentStatus: fd.get("paid") === "on" ? "PAID" : "UNPAID",
      subtotal, voucherCode: cleanCode(str(fd, "voucherCode")), discount, deliveryFee, total: subtotal - discount + deliveryFee,
      items: { create: lines.map((l) => ({ ...l, productId: l.productId && known.has(l.productId) ? l.productId : null })) },
    },
  });
  await saveContact(str(fd, "phone"), str(fd, "customerName"), "Manual order", false);
  revalidatePath("/admin", "layout");
  redirect(`/admin/orders/${id}`);
}

export async function deleteOrder(id: string) {
  await requireOwner();
  await db.order.delete({ where: { id } });
  revalidatePath("/admin", "layout");
  redirect("/admin/orders");
}

// ───────── Bakery accounts ─────────
export async function saveAccount(fd: FormData) {
  await requireOwner();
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
  return "DN-" + String(n).padStart(4, "0");
}

export async function createInvoice(fd: FormData) {
  await requireOwner();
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

export async function updateInvoice(fd: FormData) {
  await requireOwner();
  const id = str(fd, "id");
  const lines = (JSON.parse(str(fd, "lines") || "[]") as { productId: string; name: string; quantity: number; unitPrice: number }[])
    .filter((l) => l.name && l.quantity > 0)
    .map((l) => ({ productId: l.productId || null, name: l.name, quantity: Math.round(l.quantity), unitPrice: Math.round(l.unitPrice) }));
  if (!lines.length) throw new Error("Add at least one item.");
  const inv = await db.invoice.findUniqueOrThrow({ where: { id }, include: { account: true } });
  const issue = dateOr(str(fd, "issueDate"));
  const due = new Date(issue);
  due.setDate(due.getDate() + inv.account.paymentTerms);
  await db.invoiceItem.deleteMany({ where: { invoiceId: id } });
  await db.invoice.update({
    where: { id },
    data: { issueDate: issue, dueDate: due, notes: str(fd, "notes"), total: lines.reduce((n, l) => n + l.quantity * l.unitPrice, 0), items: { create: lines } },
  });
  revalidatePath("/admin", "layout");
  redirect(`/admin/finance/invoices/${id}`);
}

export async function deleteInvoice(id: string) {
  await requireOwner();
  const inv = await db.invoice.delete({ where: { id } });
  revalidatePath("/admin", "layout");
  redirect(`/admin/finance/accounts/${inv.accountId}`);
}

export async function addPayment(fd: FormData) {
  await requireOwner();
  const amount = int(fd, "amount");
  if (amount <= 0) return;
  await db.payment.create({
    data: {
      accountId: str(fd, "accountId"), amount,
      method: str(fd, "method") || "CASH", reference: str(fd, "reference"), date: dateOr(str(fd, "date")),
    },
  });
  revalidatePath("/admin", "layout");
}

export async function deletePayment(id: string) {
  await requireOwner();
  // Shares of a combined payment are removed together, from the Payments received page.
  await db.payment.deleteMany({ where: { id, batchId: null } });
  revalidatePath("/admin", "layout");
}

export async function addReturn(fd: FormData) {
  await requireOwner();
  const item = str(fd, "item");
  const productId = item.startsWith("p:") ? item.slice(2) : str(fd, "productId");
  const product = productId ? await db.product.findUnique({ where: { id: productId } }) : null;
  const quantity = int(fd, "quantity");
  if (quantity <= 0) return;
  if (item.startsWith("n:")) fd.set("name", item.slice(2));
  await db.stockReturn.create({
    data: {
      accountId: str(fd, "accountId"), productId: product?.id ?? null, name: product?.name ?? (str(fd, "name") || "Item"),
      quantity, credit: 0, reason: str(fd, "reason"), date: dateOr(str(fd, "date")),
    },
  });
  revalidatePath("/admin", "layout");
}

export async function deleteReturn(id: string) {
  await requireOwner();
  await db.stockReturn.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}

/** The bakery reports what it sold: one row per item, priced at the delivery price. */
export async function addSales(fd: FormData) {
  await requireOwner();
  const accountId = str(fd, "accountId");
  const day = dateOr(str(fd, "date"));
  type Line = { name: string; productId: string | null; quantity: number; unitPrice: number; left?: number | null };
  let lines = JSON.parse(str(fd, "lines") || "[]") as Line[];
  if (str(fd, "mode") === "count") {
    // Weekly stock count: the bakery says how many are left, so sold = what we think is there minus that.
    const a = await db.bakeryAccount.findUnique({ where: { id: accountId }, include: { invoices: { include: { items: true }, orderBy: { issueDate: "asc" } }, sales: true, returns: true } });
    if (!a) return;
    const stock = stockAtBranch(a.invoices.flatMap((i) => i.items), a.sales, a.returns);
    lines = lines
      .filter((l) => l.left != null && Number.isFinite(l.left) && l.left >= 0)
      .map((l) => ({ ...l, quantity: (stock.find((s) => s.name === l.name)?.atBakery ?? 0) - Math.round(l.left as number) }));
  }
  const rows = lines
    .filter((l) => l.name && Math.round(l.quantity) > 0)
    .map((l) => ({ accountId, name: l.name, productId: l.productId || null, quantity: Math.round(l.quantity), unitPrice: Math.max(0, Math.round(l.unitPrice)), date: day }));
  if (!rows.length) return;
  await db.stockSale.createMany({ data: rows });
  revalidatePath("/admin", "layout");
}

export async function updateSale(fd: FormData) {
  await requireOwner();
  const id = str(fd, "id");
  const quantity = Math.max(0, int(fd, "quantity"));
  if (quantity === 0) await db.stockSale.delete({ where: { id } });
  else await db.stockSale.update({ where: { id }, data: { quantity, unitPrice: Math.max(0, int(fd, "unitPrice")) } });
  revalidatePath("/admin", "layout");
}

export async function deleteSale(id: string) {
  await requireOwner();
  await db.stockSale.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}

// ───────── Combined payments ─────────
export async function addCombinedPayment(_: unknown, fd: FormData) {
  await requireOwner();
  const amount = int(fd, "amount");
  const accountIds = fd.getAll("accountIds").map(String).filter(Boolean);
  if (amount <= 0) return { error: "Enter the amount received." };
  if (!accountIds.length) return { error: "Choose at least one bakery." };
  const known = await db.bakeryAccount.findMany({ where: { id: { in: accountIds } }, select: { id: true } });
  const ids = accountIds.filter((id) => known.some((k) => k.id === id));
  const parts = allocate(amount, await openBalances(), ids);
  const method = ["CASH", "BANK", "CHEQUE"].includes(str(fd, "method")) ? str(fd, "method") : "BANK";
  const reference = str(fd, "reference");
  const day = dateOr(str(fd, "date"));
  await db.paymentBatch.create({
    data: {
      amount, method, reference, note: str(fd, "note"), date: day,
      payments: { create: parts.map((p) => ({ accountId: p.accountId, amount: p.amount, method, reference, date: day })) },
    },
  });
  revalidatePath("/admin", "layout");
  return { ok: `Recorded ${parts.length} part${parts.length === 1 ? "" : "s"} across ${new Set(parts.map((p) => p.accountId)).size} bakeries.` };
}
export async function deleteCombinedPayment(id: string) {
  await requireOwner();
  await db.paymentBatch.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}

// ───────── Expenses ─────────
export async function addExpense(fd: FormData) {
  await requireOwner();
  const category = str(fd, "category");
  const amount = int(fd, "amount");
  if (!EXPENSE_CATEGORIES[category] || amount <= 0) return;
  await db.expense.create({ data: { category, amount, note: str(fd, "note"), date: dateOr(str(fd, "date")) } });
  revalidatePath("/admin", "layout");
}
export async function deleteExpense(id: string) {
  await requireOwner();
  await db.expense.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}

// ───────── Settings ─────────
export async function saveSettings(fd: FormData) {
  await requireOwner();
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (!fd.has(key)) continue; // settings that live on other pages (like the shop front's) stay as they are
    const value = str(fd, key);
    await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  revalidatePath("/", "layout");
}

const SHOP_FRONT: Record<string, string[]> = {
  shopLook: ["classic", "gulberg"],
  streetTime: ["auto", "morning", "evening", "night"],
  streetWeather: ["auto", "clear", "cloudy", "rain", "fog"],
};
export async function saveShopFront(fd: FormData) {
  await requireOwner();
  for (const [key, allowed] of Object.entries(SHOP_FRONT)) {
    const value = str(fd, key);
    if (!allowed.includes(value)) continue;
    await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  revalidatePath("/");
  revalidatePath("/admin/shop-front");
}

// ───────── Reviews ─────────
export async function saveReview(fd: FormData) {
  await requireAdmin();
  const name = str(fd, "name");
  const text = str(fd, "text");
  if (!name || !text) return;
  const rating = Math.min(5, Math.max(1, int(fd, "rating") || 5));
  await db.review.create({ data: { name: name.slice(0, 80), text: text.slice(0, 1200), rating, when: str(fd, "when").slice(0, 40), sortOrder: int(fd, "sortOrder"), productId: await productIdOrNull(str(fd, "productId")) } });
  revalidatePath("/", "layout");
}
async function productIdOrNull(id: string) {
  if (!id) return null;
  return (await db.product.findUnique({ where: { id }, select: { id: true } }))?.id ?? null;
}
/** Which product a review or customer photo is about (shown on that product's page). */
export async function setReviewProduct(fd: FormData) {
  await requireAdmin();
  await db.review.update({ where: { id: str(fd, "id") }, data: { productId: await productIdOrNull(str(fd, "productId")) } });
  revalidatePath("/", "layout");
}
export async function setPhotoProduct(fd: FormData) {
  await requireAdmin();
  await db.customerPhoto.update({ where: { id: str(fd, "id") }, data: { productId: await productIdOrNull(str(fd, "productId")) } });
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
  const r = await db.review.delete({ where: { id } });
  if (r.photo) await deleteImage(r.photo);
  revalidatePath("/", "layout");
}

// ───────── Happy customer photos ─────────
export async function addCustomerPhotos(fd: FormData) {
  await requireAdmin();
  const caption = str(fd, "caption").slice(0, 80);
  const productId = await productIdOrNull(str(fd, "productId"));
  const last = await db.customerPhoto.findFirst({ orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
  let order = (last?.sortOrder ?? 0) + 1;
  for (const f of fd.getAll("photos").slice(0, 12)) {
    const image = await saveImage(f);
    if (image) await db.customerPhoto.create({ data: { image, caption, productId, sortOrder: order++ } });
  }
  revalidatePath("/", "layout");
}
export async function toggleCustomerPhoto(id: string) {
  await requireAdmin();
  const p = await db.customerPhoto.findUniqueOrThrow({ where: { id } });
  await db.customerPhoto.update({ where: { id }, data: { visible: !p.visible } });
  revalidatePath("/", "layout");
}
export async function deleteCustomerPhoto(id: string) {
  await requireAdmin();
  const p = await db.customerPhoto.delete({ where: { id } });
  await deleteImage(p.image);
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
    title: text("title"),
    sign: text("sign") || DEFAULT_STALL.sign,
    tagline: text("tagline"),
    headline: text("headline"),
    headlineAccent: text("headlineAccent"),
    specialsTitle: text("specialsTitle") || DEFAULT_STALL.specialsTitle,
    specials,
    shelf,
    bellText: text("bellText", 30) || DEFAULT_STALL.bellText,
    theme: THEME_CHOICES.some((t) => t.value === text("theme")) ? text("theme") : "auto",
  };
  const value = JSON.stringify(config);
  await db.setting.upsert({ where: { key: "stall" }, update: { value }, create: { key: "stall", value } });
  revalidatePath("/", "layout");
  redirect("/admin/stall?saved=1");
}

// ───────── Staff ─────────
const USERNAME = /^[a-z0-9._-]{3,32}$/;

export async function changePassword(_: unknown, fd: FormData) {
  const me = await requireUser();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const name = str(fd, "name");
  const user = await db.user.findUnique({ where: { id: me.id } });
  if (!user) return { error: "Account not found." };
  if (name && name !== user.name) await db.user.update({ where: { id: me.id }, data: { name } });
  if (!next) { revalidatePath("/admin", "layout"); return { ok: "Saved." }; }
  if (!(await verifyPassword(current, user.passwordHash))) return { error: "Your current password isn't right." };
  if (next.length < PASSWORD_MIN) return { error: `New password must be at least ${PASSWORD_MIN} characters.` };
  if (next !== String(fd.get("confirm") ?? "")) return { error: "The new passwords don't match." };
  const updated = await db.user.update({ where: { id: me.id }, data: { passwordHash: await hashPassword(next), sessionVersion: { increment: 1 } } });
  await createSession(updated); // other devices are signed out, this one stays in
  return { ok: "Password changed. You've been signed out on other devices." };
}

async function activeOwners(exceptId?: string) {
  return db.user.count({ where: { role: "OWNER", active: true, ...(exceptId ? { id: { not: exceptId } } : {}) } });
}

export async function createUser(_: unknown, fd: FormData) {
  await requireOwner();
  const name = str(fd, "name");
  const username = str(fd, "username").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const role = str(fd, "role") === "OWNER" ? "OWNER" : "WORKER";
  if (!name) return { error: "Enter a name." };
  if (!USERNAME.test(username)) return { error: "Username: 3–32 characters, lowercase letters, numbers, dots, dashes or underscores." };
  if (password.length < PASSWORD_MIN) return { error: `Password must be at least ${PASSWORD_MIN} characters.` };
  if (await db.user.findUnique({ where: { username } })) return { error: "That username is taken." };
  await db.user.create({ data: { name, username, role, passwordHash: await hashPassword(password) } });
  revalidatePath("/admin/team");
  return { ok: `Account created for ${name}. Share the username and password with them.` };
}

export async function updateUser(_: unknown, fd: FormData) {
  const me = await requireOwner();
  const id = str(fd, "id");
  const user = await db.user.findUnique({ where: { id } });
  if (!user) return { error: "Account not found." };
  const role = str(fd, "role") === "OWNER" ? "OWNER" : "WORKER";
  const active = fd.get("active") === "on";
  const password = String(fd.get("password") ?? "");
  if ((role !== "OWNER" || !active) && user.role === "OWNER" && (await activeOwners(id)) === 0)
    return { error: "There must be at least one active owner." };
  if (id === me.id && !active) return { error: "You can't deactivate your own account." };
  if (password && password.length < PASSWORD_MIN) return { error: `Password must be at least ${PASSWORD_MIN} characters.` };
  const signOut = !!password || !active || role !== user.role;
  await db.user.update({
    where: { id },
    data: {
      name: str(fd, "name") || user.name, role, active,
      ...(password ? { passwordHash: await hashPassword(password) } : {}),
      ...(signOut ? { sessionVersion: { increment: 1 } } : {}),
    },
  });
  if (id === me.id && signOut) { await destroySession(); redirect("/admin/login"); }
  revalidatePath("/admin/team");
  return { ok: password ? "Saved. The new password is active." : "Saved." };
}

export async function deleteUser(id: string) {
  const me = await requireOwner();
  if (id === me.id) return;
  const user = await db.user.findUnique({ where: { id } });
  if (!user) return;
  if (user.role === "OWNER" && user.active && (await activeOwners(id)) === 0) return;
  await db.user.delete({ where: { id } });
  revalidatePath("/admin/team");
}

// ───────── Vouchers ─────────
export async function previewVoucher(code: string, subtotal: number) {
  await requireAdmin();
  return evaluateVoucher(await findVoucher(code), Math.max(0, Math.round(subtotal)));
}

const dateOrNull = (v: string, end = false) => (v ? new Date(v + (end ? "T23:59:59+05:00" : "T00:00:00+05:00")) : null);

export async function saveVoucher(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const code = cleanCode(str(fd, "code"));
  const kind = str(fd, "kind") === "FLAT" ? "FLAT" : "PERCENT";
  const value = Math.max(1, int(fd, "value"));
  if (!code) throw new Error("Give the voucher a code.");
  if (kind === "PERCENT" && value > 100) throw new Error("A percentage can't be more than 100.");
  const clash = await db.voucher.findUnique({ where: { code } });
  if (clash && clash.id !== id) throw new Error(`The code ${code} already exists.`);
  const data = {
    code, kind, value, minOrder: Math.max(0, int(fd, "minOrder")), maxUses: Math.max(0, int(fd, "maxUses")),
    active: fd.get("active") === "on", startsAt: dateOrNull(str(fd, "startsAt")), endsAt: dateOrNull(str(fd, "endsAt"), true), note: str(fd, "note").slice(0, 200),
  };
  if (id) await db.voucher.update({ where: { id }, data });
  else await db.voucher.create({ data });
  revalidatePath("/admin/vouchers");
}

export async function deleteVoucher(id: string) {
  await requireAdmin();
  await db.voucher.delete({ where: { id } });
  revalidatePath("/admin/vouchers");
}

// ───────── Sale banners ─────────
const THEMES = ["blush", "butter", "lilac", "sage", "peach", "forest"];
export async function saveBanner(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const title = str(fd, "title").slice(0, 80);
  if (!title) throw new Error("A banner needs a headline.");
  let link = str(fd, "link") || "/shop";
  if (!link.startsWith("/") && !/^https:\/\//.test(link)) link = "/" + link;
  const data = {
    title, subtitle: str(fd, "subtitle").slice(0, 160), code: cleanCode(str(fd, "code")), link: link.slice(0, 300),
    theme: THEMES.includes(str(fd, "theme")) ? str(fd, "theme") : "blush",
    active: fd.get("active") === "on", startsAt: dateOrNull(str(fd, "startsAt")), endsAt: dateOrNull(str(fd, "endsAt"), true), sortOrder: int(fd, "sortOrder"),
  };
  if (id) await db.banner.update({ where: { id }, data });
  else await db.banner.create({ data });
  revalidatePath("/", "layout");
}

export async function deleteBanner(id: string) {
  await requireAdmin();
  await db.banner.delete({ where: { id } });
  revalidatePath("/", "layout");
}

// ───────── Customer contacts ─────────
export async function addContact(fd: FormData) {
  await requireAdmin();
  const phone = normalizePhone(str(fd, "phone"));
  if (!phone) throw new Error("That doesn't look like a phone number.");
  const name = str(fd, "name").slice(0, 100);
  const hit = await db.contact.findUnique({ where: { phone } });
  if (hit) await db.contact.update({ where: { phone }, data: { name: name || hit.name, optedOut: false } });
  else await db.contact.create({ data: { phone, name, source: "Added by hand" } });
  revalidatePath("/admin/customers");
}

export async function setContactOptOut(id: string, optedOut: boolean) {
  await requireAdmin();
  await db.contact.update({ where: { id }, data: { optedOut } });
  revalidatePath("/admin/customers");
}

export async function deleteContact(id: string) {
  await requireAdmin();
  await db.contact.delete({ where: { id } });
  revalidatePath("/admin/customers");
}

// ───────── Reminders ("Remind me next year") ─────────
export async function markReminderSent(id: string) {
  await requireAdmin();
  const year = Number(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" }).slice(0, 4));
  await db.reminder.update({ where: { id }, data: { sentYear: year } });
  revalidatePath("/admin/reminders");
}
export async function deleteReminder(id: string) {
  await requireAdmin();
  await db.reminder.delete({ where: { id } });
  revalidatePath("/admin/reminders");
}
