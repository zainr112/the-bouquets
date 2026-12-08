import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { db } from "./db";
import { getSettings } from "./settings";
import { SITE_URL } from "./site";
import { normalizePhone } from "./marketing";

/**
 * Alerts come from this address. Its domain must be verified in Brevo (Senders, domains & dedicated IPs → Domains).
 * The domain's own mail (iCloud) is not touched: Brevo only needs a few TXT records, no MX change.
 */
export const ALERT_FROM = { email: "orders@thebouquets.store", name: "The Bouquets" };

const rs = (n: number) => `Rs ${n.toLocaleString("en-US")}`;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** The addresses typed in Settings → Order alert email, cleaned up. */
export function alertAddresses(raw: string) {
  return [...new Set(raw.split(/[,;\s]+/).map((e) => e.trim().toLowerCase()).filter((e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)))].slice(0, 5);
}

/** Brevo's reply, turned into words the owner can act on. */
function brevoError(status: number, body: string) {
  if (status === 401) return "Brevo didn't accept the API key. Make a new key in Brevo and save it again in Cloudflare as BREVO_API_KEY.";
  if (/sender/i.test(body)) return `Brevo hasn't verified ${ALERT_FROM.email} yet. Finish the domain check in Brevo (Senders, domains & dedicated IPs).`;
  if (status === 403 || /not activated|suspended/i.test(body)) return "Brevo has not activated sending on your account yet. Check your Brevo dashboard or email.";
  return `Brevo said: ${body.slice(0, 200) || status}`;
}

/**
 * Sends one email through Brevo's free plan (300 a day). Never throws: returns the reason it failed.
 * Needs the Worker secret BREVO_API_KEY (Cloudflare → Workers → the-bouquets → Settings → Variables and Secrets).
 */
export async function sendEmail(to: string, subject: string, html: string, text: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const { env } = getCloudflareContext();
    const key = (env as unknown as Record<string, string | undefined>).BREVO_API_KEY;
    if (!key) {
      if (process.env.NODE_ENV === "development") console.log(`[email] not sent (no BREVO_API_KEY) to ${to}: ${subject}`);
      return { ok: false, error: "Email sending isn't connected yet: add your Brevo API key in Cloudflare as BREVO_API_KEY." };
    }
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: ALERT_FROM, to: [{ email: to }], subject, htmlContent: html, textContent: text, tags: ["order-alert"] }),
    });
    if (!res.ok) {
      const error = brevoError(res.status, await res.text().catch(() => ""));
      console.error("sendEmail", to, res.status, error);
      return { ok: false, error };
    }
    return { ok: true };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    console.error("sendEmail", to, error);
    return { ok: false, error };
  }
}

type AlertOrder = {
  id: string; code: string; customerName: string; phone: string; email: string; address: string; area: string;
  deliveryDate: string; cardMessage: string; notes: string; secretSender: boolean;
  subtotal: number; discount: number; voucherCode: string; referralCode: string; deliveryFee: number; total: number;
  items: { name: string; price: number; quantity: number; message: string }[];
};

/** The new-order email: what was ordered, for whom, and a button to open it in the admin. */
export function orderAlert(o: AlertOrder) {
  const link = `${SITE_URL}/admin/orders/${o.id}`;
  const wa = `https://wa.me/${normalizePhone(o.phone) || o.phone.replace(/\D/g, "")}`;
  const subject = `🌸 New order ${o.code} · ${rs(o.total)} · ${o.customerName}`;
  const code = o.voucherCode || o.referralCode;
  const rows: [string, string][] = [
    ["Customer", o.customerName],
    ["Phone", o.phone],
    ...(o.email ? [["Email", o.email] as [string, string]] : []),
    ["Area", o.area],
    ["Address", o.address],
    ...(o.deliveryDate ? [["Date", o.deliveryDate] as [string, string]] : []),
    ...(o.cardMessage ? [["Card message", o.cardMessage] as [string, string]] : []),
    ...(o.notes ? [["Notes", o.notes] as [string, string]] : []),
    ...(o.secretSender ? [["Surprise mode", "Yes: keep the sender's name secret"] as [string, string]] : []),
  ];
  const money: [string, string][] = [
    ["Items", rs(o.subtotal)],
    ...(o.discount ? [[`Discount${code ? ` (${code})` : ""}`, `− ${rs(o.discount)}`] as [string, string]] : []),
    ["Delivery", rs(o.deliveryFee)],
  ];

  const td = "padding:6px 0;vertical-align:top;font-size:14px;";
  const html = `<!doctype html><html><body style="margin:0;background:#f6efdf;font-family:Helvetica,Arial,sans-serif;color:#24392d">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
  <div style="background:#24392d;color:#f6efdf;border-radius:14px 14px 0 0;padding:20px 24px">
    <div style="font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#e2c27f">New website order</div>
    <div style="font-family:Georgia,serif;font-size:28px;margin-top:6px">${esc(o.code)} · ${esc(rs(o.total))}</div>
  </div>
  <div style="background:#fff;border-radius:0 0 14px 14px;padding:20px 24px">
    <table style="width:100%;border-collapse:collapse">
      ${o.items.map((i) => `<tr><td style="${td}">${i.quantity} × ${esc(i.name)}${i.message ? `<div style="color:#8a2a3b;font-size:13px">On the cake: “${esc(i.message)}”</div>` : ""}</td><td style="${td}text-align:right;white-space:nowrap">${esc(rs(i.price * i.quantity))}</td></tr>`).join("")}
      <tr><td colspan="2" style="border-top:1px solid #eee;padding-top:6px"></td></tr>
      ${money.map(([k, v]) => `<tr><td style="${td}color:#666">${esc(k)}</td><td style="${td}text-align:right">${esc(v)}</td></tr>`).join("")}
      <tr><td style="${td}font-weight:bold">Total</td><td style="${td}text-align:right;font-weight:bold">${esc(rs(o.total))}</td></tr>
    </table>
    <table style="width:100%;border-collapse:collapse;margin-top:16px;border-top:1px solid #eee">
      ${rows.map(([k, v]) => `<tr><td style="${td}color:#666;width:110px">${esc(k)}</td><td style="${td}white-space:pre-line">${esc(v)}</td></tr>`).join("")}
    </table>
    <div style="margin-top:22px">
      <a href="${link}" style="display:inline-block;background:#24392d;color:#f6efdf;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:14px">Open the order</a>
      <a href="${wa}" style="display:inline-block;margin-left:8px;background:#25D366;color:#123;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:14px">WhatsApp ${esc(o.customerName.split(" ")[0])}</a>
    </div>
    <p style="font-size:12px;color:#999;margin-top:22px">Payment is by bank transfer: check for it before you confirm the order.</p>
  </div>
</div></body></html>`;

  const text = [
    `New website order ${o.code}: ${rs(o.total)}`,
    "",
    ...o.items.map((i) => `${i.quantity} x ${i.name}  ${rs(i.price * i.quantity)}${i.message ? `\n   On the cake: "${i.message}"` : ""}`),
    "",
    ...money.map(([k, v]) => `${k}: ${v}`),
    `Total: ${rs(o.total)}`,
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    `Open the order: ${link}`,
    `WhatsApp: ${wa}`,
  ].join("\n");
  return { subject, html, text };
}

/** Emails the new-order alert to every address in Settings. Runs after the customer's page has loaded. */
export async function sendOrderAlert(orderId: string) {
  const to = alertAddresses((await getSettings()).orderAlertEmail);
  if (!to.length) return;
  const o = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!o) return;
  const { subject, html, text } = orderAlert(o);
  for (const addr of to) await sendEmail(addr, subject, html, text);
}

/** Starts the alert without making the customer wait for it. */
export function queueOrderAlert(orderId: string) {
  const job = sendOrderAlert(orderId).catch((e) => console.error("sendOrderAlert", e));
  try {
    getCloudflareContext().ctx.waitUntil(job);
  } catch {
    // Outside the Workers runtime the promise simply runs on.
  }
}
