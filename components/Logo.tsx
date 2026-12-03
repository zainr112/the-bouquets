import Image from "next/image";

const SRC = { brown: "/logo.png", light: "/logo-light.png", green: "/logo-green.png" } as const;

/** The Bouquets signature logo (from the brand cards). Size it with a height class, e.g. "h-14". */
export default function Logo({ tone = "brown", className = "h-14", priority = false }: { tone?: keyof typeof SRC; className?: string; priority?: boolean }) {
  return <Image src={SRC[tone]} alt="The Bouquets — Estd 2025" width={1338} height={618} priority={priority} className={`w-auto ${className}`} />;
}
