import { requireUser } from "@/lib/auth";
import { PageHead } from "@/components/admin/ui";
import AccountForm from "./AccountForm";

export const metadata = { title: "My account" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const me = await requireUser();
  const { welcome } = await searchParams;
  return (
    <>
      <PageHead title="My account" sub={`Signed in as ${me.username} · ${me.role === "OWNER" ? "Owner" : "Staff"}`} />
      {welcome && (
        <div className="mb-6 max-w-xl rounded-md border border-forest-900/15 bg-white p-4 text-sm">
          Your owner account <b>{me.username}</b> has been created. Set your name and choose a new password below. From now on, sign in with this username and password.
        </div>
      )}
      <AccountForm name={me.name} />
    </>
  );
}
