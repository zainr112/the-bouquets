"use client";
import Logo from "@/components/Logo";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutGrid, Flower2, ShoppingBag, Tags, Landmark, Receipt, Settings, LogOut, ExternalLink, Menu, X, Store, Star, Tent, Users, Wallet, KeyRound, Boxes, BookUser, TicketPercent, Megaphone, TrendingUp, BellRing, Palette } from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { logout } from "@/app/admin/actions";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutGrid, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Flower2 },
  { href: "/admin/trending", label: "Trending order", icon: TrendingUp },
  { href: "/admin/stall", label: "Flower cart", icon: Tent },
  { href: "/admin/occasions", label: "Occasions", icon: Tags },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { section: "Bakeries", owner: true },
  { href: "/admin/finance/accounts", label: "Bakery accounts", icon: Store, owner: true },
  { href: "/admin/finance/stock", label: "Stock at bakeries", icon: Boxes, owner: true },
  { href: "/admin/finance/payments", label: "Payments received", icon: Wallet, owner: true },
  { section: "Marketing" },
  { href: "/admin/customers", label: "Customers", icon: BookUser },
  { href: "/admin/reminders", label: "Reminders", icon: BellRing },
  { href: "/admin/vouchers", label: "Vouchers", icon: TicketPercent },
  { href: "/admin/banners", label: "Sale banners", icon: Megaphone },
  { href: "/admin/shop-front", label: "Shop front", icon: Palette, owner: true },
  { section: "Finance", owner: true },
  { href: "/admin/finance", label: "Finance overview", icon: Landmark, exact: true, owner: true },
  { href: "/admin/finance/expenses", label: "Expenses", icon: Receipt, owner: true },
  { section: "Admin", owner: true },
  { href: "/admin/team", label: "Team", icon: Users, owner: true },
  { href: "/admin/settings", label: "Settings", icon: Settings, owner: true },
] as const;

/** A small spinner on the item you just tapped, shown until its page arrives. */
function Pending() {
  const { pending } = useLinkStatus();
  return <span aria-hidden className={`h-3.5 w-3.5 rounded-full border-2 border-current border-r-transparent ${pending ? "animate-spin opacity-60" : "opacity-0"}`} />;
}

export default function Sidebar({ newOrders, user }: { newOrders: number; user: SessionUser }) {
  const real = usePathname();
  // The tapped item lights up at once, before its page has loaded, so the portal answers every tap straight away.
  const [tapped, setTapped] = useState<string | null>(null);
  useEffect(() => setTapped(null), [real]);
  const path = tapped ?? real;
  const [open, setOpen] = useState(false);
  const nav = (
    <nav className="flex flex-1 flex-col gap-0.5 px-3">
      {NAV.filter((n) => user.role === "OWNER" || !("owner" in n && n.owner)).map((n, i) =>
        "section" in n ? (
          <div key={i} className="eyebrow mt-6 mb-2 px-3 text-cream-100/35">{n.section}</div>
        ) : (
          (() => {
            const active = "exact" in n && n.exact ? path === n.href : path.startsWith(n.href);
            const Icon = n.icon;
            return (
              <Link key={n.href} href={n.href} onClick={() => { setTapped(n.href); setOpen(false); }}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] transition ${active ? "bg-cream-100 text-forest-900" : "text-cream-100/75 hover:bg-cream-100/10 hover:text-cream-100"}`}>
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                <span className="flex-1">{n.label}</span>
                <Pending />
                {n.href === "/admin/orders" && newOrders > 0 && (
                  <span className="rounded-full bg-blush-300 px-2 py-0.5 text-[11px] font-semibold text-forest-900">{newOrders}</span>
                )}
              </Link>
            );
          })()
        )
      )}
      <div className="mt-auto space-y-0.5 pb-5 pt-6">
        <div className="mb-2 border-t border-cream-100/10 px-3 pt-4 text-[13px] text-cream-100/80">
          {user.name}<span className="block text-[11px] uppercase tracking-wider text-cream-100/40">{user.role === "OWNER" ? "Owner" : "Staff"}</span>
        </div>
        <Link href="/admin/account" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] text-cream-100/60 hover:text-cream-100">
          <KeyRound className="h-[18px] w-[18px]" strokeWidth={1.6} /> My account
        </Link>
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] text-cream-100/60 hover:text-cream-100">
          <ExternalLink className="h-[18px] w-[18px]" strokeWidth={1.6} /> View store
        </Link>
        <form action={logout}>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] text-cream-100/60 hover:text-cream-100">
            <LogOut className="h-[18px] w-[18px]" strokeWidth={1.6} /> Sign out
          </button>
        </form>
      </div>
    </nav>
  );
  const brand = (
    <Link href="/admin" onClick={() => { setTapped("/admin"); setOpen(false); }} className="block px-6 py-7" aria-label="Back to the overview">
      <Logo tone="light" className="h-14" />
      <div className="eyebrow mt-2 text-[10px] text-blush-300">Studio</div>
    </Link>
  );
  return (
    <>
      <aside className="no-print fixed inset-y-0 left-0 hidden w-64 flex-col overflow-y-auto overscroll-contain bg-forest-900 [scrollbar-color:rgba(246,243,238,.2)_transparent] [scrollbar-width:thin] lg:flex">{brand}{nav}</aside>
      <div className="no-print sticky top-0 z-30 flex items-center justify-between bg-forest-900 px-5 py-3 lg:hidden">
        <Link href="/admin" onClick={() => setTapped("/admin")} className="flex items-center gap-2" aria-label="Back to the overview"><Logo tone="light" className="h-10" /><span className="text-sm italic text-blush-300">studio</span></Link>
        <button onClick={() => setOpen(true)} className="text-cream-100" aria-label="Menu"><Menu className="h-6 w-6" /></button>
      </div>
      {open && (
        <div className="no-print fixed inset-0 z-50 flex flex-col overflow-y-auto bg-forest-900 lg:hidden">
          <div className="flex items-start justify-between pr-5">{brand}<button onClick={() => setOpen(false)} className="mt-7 text-cream-100"><X className="h-6 w-6" /></button></div>
          {nav}
        </div>
      )}
    </>
  );
}
