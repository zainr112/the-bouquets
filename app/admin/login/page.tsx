"use client";
import Logo from "@/components/Logo";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { login } from "../actions";

export default function Login() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <div className="grid min-h-screen place-items-center bg-cream-100 px-5">
      <form action={action} className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="flex justify-center"><Logo tone="green" className="h-20" priority /></div>
          <div className="eyebrow mt-4 text-stone-500">Staff sign in</div>
        </div>
        <div className="space-y-4 border border-line bg-white p-7">
          <div>
            <label className="label" htmlFor="username">Username</label>
            <input id="username" name="username" autoFocus required autoCapitalize="none" autoComplete="username" className="field" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" name="password" required autoComplete="current-password" className="field" />
          </div>
          {state?.error && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
          <button disabled={pending} className="btn-primary w-full py-3.5">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign in"}</button>
        </div>
        <p className="mt-5 text-center text-[12px] text-stone-500">Forgot your password? Ask an owner to reset it.</p>
      </form>
    </div>
  );
}
