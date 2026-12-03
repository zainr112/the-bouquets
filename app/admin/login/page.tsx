"use client";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { login } from "../actions";

export default function Login() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <div className="grid min-h-screen place-items-center bg-forest-900 px-5">
      <form action={action} className="w-full max-w-sm rounded-[28px] bg-cream-100 p-9 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="font-display text-sm italic tracking-[0.2em] text-forest-900/60">the</div>
          <div className="font-display text-4xl text-forest-900">Bouquets</div>
          <div className="eyebrow mt-3 text-forest-900/45">Studio portal</div>
        </div>
        <label className="label">Password</label>
        <input type="password" name="password" autoFocus required className="field" />
        {state?.error && <p className="mt-3 text-sm text-rose-700">{state.error}</p>}
        <button disabled={pending} className="btn-primary mt-6 w-full py-3.5">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign in"}</button>
      </form>
    </div>
  );
}
