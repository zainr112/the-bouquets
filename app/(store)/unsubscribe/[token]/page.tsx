import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { leaveNewsletter } from "../../newsletter-actions";

export const metadata = { title: "Unsubscribe", robots: { index: false } };

/** The link at the bottom of every newsletter. A button, so email scanners that open links don't unsubscribe people. */
export default async function Unsubscribe({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ done?: string }> }) {
  const { token } = await params;
  const done = (await searchParams).done === "1";
  const sub = /^[a-f0-9]{16,64}$/.test(token) ? await db.subscriber.findUnique({ where: { token }, select: { email: true, active: true } }) : null;

  async function leave() {
    "use server";
    await leaveNewsletter(token);
    redirect(`/unsubscribe/${token}?done=1`);
  }

  const box = "container-x flex min-h-[60vh] flex-col items-center justify-center py-24 text-center";
  if (!sub) return <section className={box}><h1 className="text-[36px]">This link has expired</h1><p className="mt-3 text-forest-900/65">Message us on WhatsApp and we&rsquo;ll take you off the list.</p></section>;
  if (done || !sub.active)
    return (
      <section className={box}>
        <h1 className="text-[40px]">You&rsquo;re unsubscribed</h1>
        <p className="mt-3 max-w-md text-forest-900/65">{sub.email} won&rsquo;t get our newsletter any more. We&rsquo;ll miss you 🌷 You can join again any time from the bottom of our website.</p>
        <Link href="/" className="btn-primary mt-8 px-8 py-4">Back to the shop</Link>
      </section>
    );
  return (
    <section className={box}>
      <h1 className="text-[40px]">Leave our newsletter?</h1>
      <p className="mt-3 max-w-md text-forest-900/65">{sub.email} will stop getting our new arrivals and offers.</p>
      <form action={leave}><button className="btn-primary mt-8 px-8 py-4">Yes, unsubscribe me</button></form>
      <Link href="/" className="mt-4 text-[14px] underline underline-offset-4">No, keep me on it</Link>
    </section>
  );
}
