"use client";
import { useActionState, useState } from "react";
import { createUser, deleteUser, updateUser } from "@/app/admin/actions";

type Result = { error?: string; ok?: string } | null;
function Msg({ s }: { s: Result }) {
  if (!s) return null;
  return s.error ? <p className="text-sm text-red-700" role="alert">{s.error}</p> : <p className="text-sm text-forest-700" role="status">{s.ok}</p>;
}

export function NewUserForm() {
  const [state, action, pending] = useActionState(createUser, null);
  return (
    <form action={action} className="card space-y-4 p-6 lg:sticky lg:top-6">
      <h2 className="font-display text-2xl">Add a person</h2>
      <div><label className="label">Name</label><input name="name" required className="field" placeholder="e.g. Ali Raza" /></div>
      <div><label className="label">Username</label><input name="username" required autoCapitalize="none" className="field" placeholder="e.g. ali" /></div>
      <div><label className="label">Password</label><input name="password" type="text" required minLength={8} className="field" autoComplete="off" /><p className="mt-1 text-xs text-forest-900/45">At least 8 characters. They can change it under My account.</p></div>
      <div>
        <label className="label">Role</label>
        <select name="role" className="field" defaultValue="WORKER"><option value="WORKER">Staff</option><option value="OWNER">Owner</option></select>
      </div>
      <Msg s={state} />
      <button disabled={pending} className="btn-primary w-full">Create account</button>
    </form>
  );
}

type U = { id: string; name: string; username: string; role: string; active: boolean; since: string };

export function UserRow({ user: u, self }: { user: U; self: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(updateUser, null);
  return (
    <div className={`card p-5 ${u.active ? "" : "opacity-60"}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-medium">{u.name}{self && <span className="ml-2 text-xs text-forest-900/45">(you)</span>}</div>
          <div className="text-sm text-forest-900/55">{u.username} · {u.role === "OWNER" ? "Owner" : "Staff"}{!u.active && " · Deactivated"} · since {u.since}</div>
        </div>
        <button type="button" onClick={() => setOpen((o) => !o)} className="btn-ghost py-2 text-[12px]">{open ? "Close" : "Edit"}</button>
      </div>
      {open && (
        <form action={action} className="mt-5 grid gap-4 border-t border-forest-900/10 pt-5 sm:grid-cols-2">
          <input type="hidden" name="id" value={u.id} />
          <div><label className="label">Name</label><input name="name" defaultValue={u.name} className="field" /></div>
          <div>
            <label className="label">Role</label>
            <select name="role" defaultValue={u.role} className="field"><option value="WORKER">Staff</option><option value="OWNER">Owner</option></select>
          </div>
          <div className="sm:col-span-2"><label className="label">Reset password</label><input name="password" type="text" minLength={8} placeholder="Leave blank to keep" className="field" autoComplete="off" /></div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="active" defaultChecked={u.active} disabled={self} className="h-4 w-4 accent-forest-800" /> Can sign in{self && <input type="hidden" name="active" value="on" />}</label>
          <div className="sm:col-span-2"><Msg s={state} /></div>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button disabled={pending} className="btn-primary">Save</button>
            {!self && (
              <button type="button" className="btn-ghost text-red-700"
                onClick={() => { if (confirm(`Delete ${u.name}'s account? This can't be undone.`)) deleteUser(u.id); }}>
                Delete
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
