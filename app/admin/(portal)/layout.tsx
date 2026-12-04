import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import Sidebar from "@/components/admin/Sidebar";

export const dynamic = "force-dynamic";
export const metadata = { title: "Studio", robots: { index: false } };

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const me = await requireUser();
  const newOrders = await db.order.count({ where: { status: "PENDING" } });
  return (
    <div className="min-h-screen bg-cream-100 print:min-h-0 print:bg-white">
      <Sidebar newOrders={newOrders} user={me} />
      <div className="lg:pl-64 print:pl-0">
        <div className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-10 print-page print:max-w-none">{children}</div>
      </div>
    </div>
  );
}
