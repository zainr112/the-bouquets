/* Order tracking: the steps a customer sees, when each was reached, and the WhatsApp updates the team sends. */
import { SITE_URL } from "./site";
import { rs } from "./format";

export const STEPS = [
  { key: "PENDING", label: "Order received", note: "We have your order." },
  { key: "CONFIRMED", label: "Confirmed", note: "Payment and delivery time are confirmed." },
  { key: "PREPARING", label: "Being made", note: "Our florist is putting it together." },
  { key: "OUT_FOR_DELIVERY", label: "On the way", note: "It has left the studio." },
  { key: "DELIVERED", label: "Delivered", note: "Handed over with love." },
] as const;

export type Times = Record<string, string>;

export function readTimes(json: string | null | undefined): Times {
  try {
    const t = JSON.parse(json || "{}");
    return t && typeof t === "object" ? (t as Times) : {};
  } catch {
    return {};
  }
}

/** Records when an order reached a status (the first time only), and fills in any skipped earlier steps. */
export function markTimes(json: string, status: string, at = new Date()): string {
  const t = readTimes(json);
  const i = STEPS.findIndex((s) => s.key === status);
  if (i < 0) return JSON.stringify(t);
  for (let k = 1; k <= i; k++) t[STEPS[k].key] ??= at.toISOString();
  return JSON.stringify(t);
}

/** Index of the furthest step reached, or -1 for a cancelled order. */
export function stepIndex(status: string) {
  return status === "CANCELLED" ? -1 : Math.max(0, STEPS.findIndex((s) => s.key === status));
}

export const trackUrl = (code: string) => `${SITE_URL}/order/${code}`;

type O = { code: string; customerName: string; total: number; deliveryDate: string; readyPhoto: string };

/** What the team sends the customer on WhatsApp at each step. */
export function updateMessage(o: O, status: string, dateText: string) {
  const first = o.customerName.split(" ")[0];
  const link = trackUrl(o.code);
  switch (status) {
    case "CONFIRMED":
      return `Hi ${first}! This is The Bouquets 🌸 Your order ${o.code} (${rs(o.total)}) is confirmed${dateText ? ` for ${dateText}` : ""}. You can follow it here: ${link}`;
    case "PREPARING":
      return `Hi ${first}! Your order ${o.code} is being made right now 💐 Follow it here: ${link}`;
    case "OUT_FOR_DELIVERY":
      return `Hi ${first}! Your order ${o.code} is on its way 🚗${o.readyPhoto ? " Here is how it looked before it left:" : ""} ${link}`;
    case "DELIVERED":
      return `Hi ${first}! Your order ${o.code} has been delivered 🌸 Thank you for choosing The Bouquets. If you have a minute, we would love a review: ${link}`;
    default:
      return `Hi ${first}! This is The Bouquets 🌸 We have your order ${o.code}. Follow it here: ${link}`;
  }
}
