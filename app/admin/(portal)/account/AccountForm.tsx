"use client";
import { useActionState } from "react";
import { changePassword } from "@/app/admin/actions";

export default function AccountForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState(changePassword, null);
  return (
    <form action={action} className="card max-w-xl space-y-5 p-6">
      <div><label className="label" htmlFor="name">Your name</label><input id="name" name="name" defaultValue={name} className="field" /></div>
      <div className="border-t border-forest-900/10 pt-5">
        <h2 className="mb-4 font-display text-2xl">Change password</h2>
        <div className="space-y-4">
          <div><label className="label" htmlFor="current">Current password</label><input id="current" name="current" type="password" autoComplete="current-password" className="field" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="next">New password</label><input id="next" name="next" type="password" minLength={8} autoComplete="new-password" className="field" /></div>
            <div><label className="label" htmlFor="confirm">Repeat new password</label><input id="confirm" name="confirm" type="password" autoComplete="new-password" className="field" /></div>
          </div>
          <p className="text-xs text-forest-900/50">At least 8 characters. Leave blank to keep your current password.</p>
        </div>
      </div>
      {state && "error" in state && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
      {state && "ok" in state && <p className="text-sm text-forest-700" role="status">{state.ok}</p>}
      <button disabled={pending} className="btn-primary">Save</button>
    </form>
  );
}
