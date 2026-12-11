/* Payment methods and delivery timing offered at checkout. Pure functions with no database access,
   so the checkout form (in the browser) and the order action (on the server) use the same rules. */
import { rs } from "./format";

export type PayMethod = "BANK" | "COD" | "JAZZCASH" | "EASYPAISA";

export const PAY_LABEL: Record<string, string> = {
  BANK: "Bank transfer",
  COD: "Cash on delivery",
  JAZZCASH: "JazzCash",
  EASYPAISA: "Easypaisa",
};

/** What the owner has switched on in Settings. Bank transfer is always offered. */
export type PayOptions = { codMax: number; jazzcash: string; easypaisa: string };

export function payOptions(s: { codMax: string; jazzcash: string; easypaisa: string }): PayOptions {
  const n = Number(s.codMax);
  return { codMax: s.codMax.trim() && Number.isFinite(n) && n > 0 ? Math.round(n) : 0, jazzcash: s.jazzcash.trim(), easypaisa: s.easypaisa.trim() };
}

/** The methods a customer may choose for an order of this total (cash on delivery only up to the owner's limit). */
export function methodsFor(o: PayOptions, total?: number): PayMethod[] {
  const m: PayMethod[] = ["BANK"];
  if (o.jazzcash) m.push("JAZZCASH");
  if (o.easypaisa) m.push("EASYPAISA");
  if (o.codMax > 0 && (total == null || total <= o.codMax)) m.push("COD");
  return m;
}

/** One line for product pages and the bag, e.g. "Pay by bank transfer, JazzCash or cash on delivery (orders up to Rs. 5,000)." */
export function payLine(o: PayOptions) {
  const names = methodsFor(o).map((m) => (m === "COD" ? `cash on delivery (orders up to ${rs(o.codMax)})` : m === "BANK" ? "bank transfer" : PAY_LABEL[m]));
  const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}` : names[0];
  return `Pay by ${list}.`;
}

/** Delivery time windows at checkout. The choice goes at the top of the order's notes. */
export const DELIVERY_WINDOWS = ["Morning", "Afternoon", "Evening", "Any time"] as const;

/** Today's date and the minutes since midnight in Lahore, whatever time zone the server or the phone is in. */
export function lahoreNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** The owner's same-day cutoff in minutes since midnight, from "16:00", "16" or "4 PM". Null when empty or unclear. */
export function parseCutoff(v: string): number | null {
  const m = /^\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*$/i.exec(v ?? "");
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0), ap = m[3]?.toLowerCase();
  if (ap === "pm" && h < 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  return h < 24 && min < 60 ? h * 60 + min : null;
}

export function cutoffLabel(minutes: number) {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`;
}

/** "Order by 4 PM for same-day delivery in Lahore." or "" when no cutoff is set. */
export function promiseLine(cutoff: number | null) {
  return cutoff == null ? "" : `Order by ${cutoffLabel(cutoff)} for same-day delivery in Lahore.`;
}

/** The earliest delivery date a customer can pick: today before the cutoff (or when none is set), otherwise tomorrow. */
export function earliestDate(cutoff: number | null, now = new Date()) {
  const { date, minutes } = lahoreNow(now);
  if (cutoff == null || minutes < cutoff) return date;
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
