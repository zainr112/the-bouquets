import { requireOwner } from "@/lib/auth";

export default async function FinanceLayout({ children }: { children: React.ReactNode }) {
  await requireOwner();
  return children;
}
