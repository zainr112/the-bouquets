import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import GiftCard from "@/components/shared/GiftCard";
import PrintButton from "@/components/admin/PrintButton";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, select: { code: true, customerName: true } });
  return { title: { absolute: o ? `Card - ${o.code} - ${o.customerName}` : "Card" } };
}

/** The message card, printed at its real size (120 × 80 mm) in the top corner of the page, ready to cut out. */
export default async function PrintCard({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [o] = await Promise.all([db.order.findUnique({ where: { id }, select: { id: true, code: true, cardMessage: true, secretSender: true } }), requireUser()]);
  if (!o) notFound();
  return (
    <>
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href={`/admin/orders/${o.id}`} className="inline-flex items-center gap-1.5 text-sm text-forest-900/60 hover:text-forest-900"><ArrowLeft className="h-4 w-4" /> Order {o.code}</Link>
        <PrintButton />
      </div>
      <p className="no-print mb-4 text-sm text-forest-900/60">This is exactly what the customer saw at checkout. It prints 120 × 80 mm; cut along the edge.</p>
      <div className="print-page">
        <GiftCard message={o.cardMessage} secret={o.secretSender} className="w-full max-w-[480px] print:w-[120mm] print:max-w-none" />
      </div>
    </>
  );
}
