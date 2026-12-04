import { db } from "@/lib/db";
import { requireOwner } from "@/lib/auth";
import { date } from "@/lib/format";
import { PageHead } from "@/components/admin/ui";
import { NewUserForm, UserRow } from "./TeamForms";

export const metadata = { title: "Team" };

export default async function TeamPage() {
  const me = await requireOwner();
  const users = await db.user.findMany({ orderBy: [{ active: "desc" }, { role: "asc" }, { name: "asc" }] });
  return (
    <>
      <PageHead title="Team" sub="Owners can see everything. Staff can manage orders, products, occasions, reviews and the flower cart, but not finance, settings or the team." />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-3">
          {users.map((u) => (
            <UserRow key={u.id} self={u.id === me.id}
              user={{ id: u.id, name: u.name, username: u.username, role: u.role, active: u.active, since: date(u.createdAt) }} />
          ))}
        </div>
        <div><NewUserForm /></div>
      </div>
    </>
  );
}
