import Link from "next/link";

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <h1 className="text-4xl md:text-5xl">{title}</h1>
        {sub && <p className="mt-1 text-forest-900/55">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Stat({ label, value, hint, tone = "default" }: { label: string; value: string; hint?: string; tone?: "default" | "dark" | "blush" | "sage" }) {
  const tones = {
    default: "bg-white border border-forest-900/10",
    dark: "bg-forest-900 text-cream-100",
    blush: "bg-blush-200",
    sage: "bg-sage-200",
  };
  return (
    <div className={`rounded-2xl p-5 ${tones[tone]}`}>
      <div className={`text-[12px] font-medium uppercase tracking-wider ${tone === "dark" ? "text-cream-100/55" : "text-forest-900/50"}`}>{label}</div>
      <div className="mt-2 font-display text-3xl font-medium md:text-[34px]">{value}</div>
      {hint && <div className={`mt-1 text-xs ${tone === "dark" ? "text-cream-100/55" : "text-forest-900/50"}`}>{hint}</div>}
    </div>
  );
}

const BADGE: Record<string, string> = {
  PENDING: "bg-blush-300 text-forest-900", CONFIRMED: "bg-sage-200 text-forest-900", PREPARING: "bg-[#F3E1A6] text-forest-900",
  OUT_FOR_DELIVERY: "bg-[#D8CFE6] text-forest-900", DELIVERED: "bg-forest-800 text-cream-100", CANCELLED: "bg-forest-900/10 text-forest-900/50",
  PAID: "bg-forest-800 text-cream-100", UNPAID: "bg-cream-200 text-forest-900", PARTIAL: "bg-[#F3E1A6] text-forest-900", OVERDUE: "bg-rose-700 text-white",
};
export function Badge({ value, label }: { value: string; label?: string }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${BADGE[value] ?? "bg-cream-200"}`}>{label ?? value.replace(/_/g, " ").toLowerCase()}</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="px-6 py-14 text-center font-display text-xl italic text-forest-900/45">{children}</div>;
}

export function TabLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return <Link href={href} className={`rounded-full px-4 py-2 text-[13px] transition ${active ? "bg-forest-900 text-cream-100" : "bg-white text-forest-900/70 hover:text-forest-900"}`}>{children}</Link>;
}
