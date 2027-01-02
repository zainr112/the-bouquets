/* "Remind me next year" dates: stored as MM-DD, worked out against today's date in Lahore. */
export const REMIND_DAYS_BEFORE = 10;

export function lahoreToday() {
  return new Date(`${new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" })}T00:00:00Z`);
}

/** Days from today until the next time this MM-DD comes round (0 = today). */
export function daysUntil(day: string, today = lahoreToday()) {
  const y = today.getUTCFullYear();
  const [m, d] = day.split("-").map(Number);
  let next = Date.UTC(y, m - 1, d);
  if (next < today.getTime()) next = Date.UTC(y + 1, m - 1, d);
  return Math.round((next - today.getTime()) / 86400000);
}

/** Due: coming up within the reminder window and not yet sent this year. */
export const isDue = (r: { day: string; sentYear: number }, today = lahoreToday()) =>
  daysUntil(r.day, today) <= REMIND_DAYS_BEFORE && r.sentYear < today.getUTCFullYear();
