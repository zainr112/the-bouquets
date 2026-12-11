"use client";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { waLink } from "@/lib/format";

/** A round WhatsApp button in the bottom corner on phones and tablets, so a customer can message the shop from any page.
 *  Hidden at checkout and on the order page, which have their own buttons, and on wide screens, where the header has the link. */
export default function WhatsAppButton({ whatsapp }: { whatsapp: string }) {
  const path = usePathname() ?? "";
  if (!whatsapp || path.startsWith("/checkout") || path.startsWith("/order")) return null;
  // On product pages it sits above the Add to bag bar at the bottom of the screen.
  const lift = path.startsWith("/product/") ? "5.5rem" : "1rem";
  return (
    <a
      href={waLink(whatsapp, "Hi The Bouquets! ")}
      target="_blank"
      rel="noreferrer"
      aria-label="Message The Bouquets on WhatsApp"
      className="fixed right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_24px_-8px_rgba(0,0,0,.45)] transition hover:scale-105 lg:hidden"
      style={{ bottom: `calc(${lift} + env(safe-area-inset-bottom))` }}
    >
      <MessageCircle className="h-7 w-7" strokeWidth={1.8} />
    </a>
  );
}
