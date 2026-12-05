import { SITE_URL } from "@/lib/site";

/** Phool stamps, the customer's friend code and any reward codes waiting for them. Shown after an order. */
export default function RewardsCard({ card, reward, code, referral, thanks }: {
  card: { filled: number; needed: number; earned: boolean } | null;
  reward: string;
  code: string;
  referral: number;
  thanks: { code: string; value: number }[];
}) {
  if (!card && !(code && referral) && !thanks.length) return null;
  const share = `Use my code ${code} at ${SITE_URL.replace("https://", "")} and get Rs ${referral.toLocaleString("en-US")} off your first order 🌸`;
  return (
    <div className="mt-8 border border-line bg-white">
      {card && (
        <div className="px-6 py-5">
          <div className="eyebrow mb-3 text-stone-500">Your phool stamps</div>
          <div className="flex flex-wrap gap-2" aria-label={`${card.filled} of ${card.needed} stamps`}>
            {Array.from({ length: card.needed }).map((_, i) => (
              <span key={i} className={`grid h-11 w-11 place-items-center rounded-full border-2 border-dashed text-[22px] ${i < card.filled ? "border-rose-700 bg-blush-100" : "border-forest-900/20"}`} aria-hidden>
                {i < card.filled ? "🌸" : i === card.needed - 1 ? "🎁" : ""}
              </span>
            ))}
          </div>
          <p className="mt-3 text-[14px] text-forest-900/75">
            {card.earned
              ? <>This is your order number {card.needed} on the card, so <b>{reward}</b> comes with it! 🎁</>
              : <>{card.needed - card.filled} more {card.needed - card.filled === 1 ? "order" : "orders"} and you get <b>{reward}</b>.</>}
          </p>
        </div>
      )}
      {code && referral > 0 && (
        <div className="border-t border-line px-6 py-5">
          <div className="eyebrow mb-2 text-stone-500">Share the love</div>
          <p className="text-[14px] text-forest-900/75">Give friends your code. They get Rs {referral.toLocaleString("en-US")} off their first order, and you get Rs {referral.toLocaleString("en-US")} off your next one.</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="border border-dashed border-rose-700 bg-blush-100 px-4 py-2 font-medium tracking-[0.14em]">{code}</span>
            <a href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noreferrer" className="btn-ghost py-2.5">Share on WhatsApp</a>
          </div>
        </div>
      )}
      {thanks.length > 0 && (
        <div className="border-t border-line bg-butter-100/60 px-6 py-5">
          <div className="eyebrow mb-2 text-stone-500">Thank-you {thanks.length === 1 ? "code" : "codes"} for you</div>
          <p className="text-[14px] text-forest-900/75">A friend used your code. Use {thanks.length === 1 ? "this" : "these"} on your next order:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {thanks.map((t) => <span key={t.code} className="border border-dashed border-forest-900/40 bg-white px-3 py-1.5 text-[14px] tracking-[0.1em]">{t.code} · Rs {t.value.toLocaleString("en-US")} off</span>)}
          </div>
        </div>
      )}
    </div>
  );
}
