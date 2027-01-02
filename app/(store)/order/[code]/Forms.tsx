"use client";
import { useActionState, useState } from "react";
import { Loader2, Star } from "lucide-react";
import { leaveReview, remindMe, type FormState } from "./actions";

export function ReviewForm({ code, firstName }: { code: string; firstName: string }) {
  const [state, action, pending] = useActionState(leaveReview.bind(null, code), {} as FormState);
  const [rating, setRating] = useState(0);
  if (state.ok)
    return <p className="text-[15px] text-forest-900/80">Thank you for your review 🌸 It will appear on our site once we have had a look.</p>;
  return (
    <form action={action} className="space-y-4">
      <div>
        <div className="mb-1.5 text-[13px] text-stone-500">How was it?</div>
        <div className="flex gap-1" role="radiogroup" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer p-0.5" title={`${n} star${n > 1 ? "s" : ""}`}>
              <input type="radio" name="rating" value={n} className="sr-only" onChange={() => setRating(n)} />
              <Star className={`h-8 w-8 transition ${n <= rating ? "fill-gold-500 text-gold-500" : "text-forest-900/25"}`} strokeWidth={1.4} />
            </label>
          ))}
        </div>
      </div>
      <div><label className="label" htmlFor="rv-text">Your review</label><textarea id="rv-text" name="text" required maxLength={800} className="field min-h-24" placeholder="How did they like it? How were the flowers and the delivery?" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="rv-name">Name to show</label><input id="rv-name" name="name" defaultValue={firstName} maxLength={80} className="field" /></div>
        <div><label className="label" htmlFor="rv-photo">A photo (optional)</label><input id="rv-photo" name="photo" type="file" accept="image/*" className="field py-2 text-[13px]" /></div>
      </div>
      {state.error && <p className="text-[14px] text-rose-700" role="alert">{state.error}</p>}
      <button disabled={pending} className="btn-primary w-full py-3.5">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send review"}</button>
    </form>
  );
}

export function ReminderForm({ code, defaultDate }: { code: string; defaultDate: string }) {
  const [state, action, pending] = useActionState(remindMe.bind(null, code), {} as FormState);
  if (state.ok)
    return <p className="text-[15px] text-forest-900/80">Done! We will message you on WhatsApp a few days before, so you never miss it. 🌷</p>;
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
      <div><label className="label" htmlFor="rm-occ">Occasion</label>
        <select id="rm-occ" name="occasion" className="field" defaultValue="Birthday"><option>Birthday</option><option>Anniversary</option><option>Other</option></select>
      </div>
      <div><label className="label" htmlFor="rm-who">For</label><input id="rm-who" name="forWhom" maxLength={60} className="field" placeholder="e.g. Ammi" /></div>
      <div><label className="label" htmlFor="rm-date">Date</label><input id="rm-date" name="date" type="date" required defaultValue={defaultDate} className="field" /></div>
      <button disabled={pending} className="btn-primary px-6 py-3.5">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Remind me"}</button>
      {state.error && <p className="text-[14px] text-rose-700 sm:col-span-4" role="alert">{state.error}</p>}
    </form>
  );
}
