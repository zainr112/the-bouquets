"use client";
import { useState, useTransition } from "react";
import { joinNewsletter } from "@/app/(store)/newsletter-actions";

/** "Join our flower club" box in the footer. */
export default function NewsletterSignup() {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function submit(fd: FormData) {
    setError("");
    start(async () => {
      const r = await joinNewsletter(String(fd.get("email") ?? ""));
      if (r.ok) setDone(true);
      else setError(r.error);
    });
  }

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
      <div>
        <div className="font-display text-[28px] leading-tight text-cream-50 md:text-[32px]">Join our flower club 💌</div>
        <p className="mt-1.5 max-w-md text-[14px] text-cream-100/60">New arrivals, Eid and Valentine&rsquo;s offers, straight to your inbox. A few emails a month, never spam.</p>
      </div>
      {done ? (
        <p role="status" className="font-script text-[30px] leading-none text-blush-300">You&rsquo;re in! See you in your inbox 🌸</p>
      ) : (
        <form action={submit} className="w-full md:max-w-md">
          <div className="flex gap-2">
            <label htmlFor="nl-email" className="sr-only">Your email</label>
            <input id="nl-email" name="email" type="email" required autoComplete="email" placeholder="Your email"
              className="min-w-0 flex-1 rounded-full border border-cream-100/25 bg-cream-100/5 px-5 py-3 text-[14px] text-cream-50 placeholder:text-cream-100/40 focus:border-cream-100/60 focus:outline-none" />
            <button disabled={pending} className="shrink-0 rounded-full bg-blush-300 px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-forest-900 transition hover:bg-blush-200 disabled:opacity-60">
              {pending ? "Joining…" : "Join"}
            </button>
          </div>
          {error && <p role="alert" className="mt-2 pl-5 text-[13px] text-blush-300">{error}</p>}
          <p className="mt-2 pl-5 text-[12px] text-cream-100/40">You can leave any time with one click.</p>
        </form>
      )}
    </div>
  );
}
