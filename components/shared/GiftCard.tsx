/* The message card that goes with an order. The checkout preview and the printed card use this same
   component, so what the customer sees is what gets printed. Sizes are in container units (cqw), so the
   card looks the same at any width: 120 mm wide when printed. */
import { Caveat } from "next/font/google";
import { Sprig } from "@/components/store/Doodles";

const hand = Caveat({ subsets: ["latin"], weight: ["500", "700"], display: "swap" });

export const CARD_MAX = 220;
export const SECRET_SIGN_OFF = "From someone who adores you 🌸";

/** Longer messages get smaller writing so they always fit on the card. */
function sizeFor(text: string) {
  const n = text.length;
  return n <= 40 ? 9 : n <= 80 ? 7.4 : n <= 140 ? 6 : 5;
}

export default function GiftCard({ message, secret = false, className = "" }: { message: string; secret?: boolean; className?: string }) {
  const text = message.trim().slice(0, CARD_MAX);
  return (
    <div className={`[container-type:inline-size] ${className}`}>
      <div className="relative flex aspect-[3/2] w-full flex-col items-center overflow-hidden bg-[#fffaf2] text-center text-forest-900 shadow-[0_1px_0_rgba(0,0,0,.04)] ring-1 ring-[#eadfce] print:shadow-none"
        style={{ padding: "5cqw 7cqw 4cqw" }}>
        <div className="pointer-events-none absolute ring-1 ring-[#e6d3c4]" style={{ inset: "2.4cqw" }} />
        <span className="block shrink-0 text-rose-700/70" style={{ width: "22cqw", height: "4.4cqw" }}><Sprig className="h-full w-full" /></span>
        <div className={`${hand.className} flex flex-1 flex-col items-center justify-center`} style={{ fontSize: `${sizeFor(text)}cqw`, lineHeight: 1.15 }}>
          <p className="whitespace-pre-wrap break-words" style={{ maxWidth: "80cqw" }}>{text || <span className="text-forest-900/30">Your message appears here</span>}</p>
          {secret && <p className="text-rose-700" style={{ marginTop: "2.2cqw", fontSize: "4.6cqw" }}>{SECRET_SIGN_OFF}</p>}
        </div>
        <div className="shrink-0 font-script text-forest-900/70" style={{ fontSize: "4.4cqw", lineHeight: 1 }}>The Bouquets</div>
      </div>
    </div>
  );
}
