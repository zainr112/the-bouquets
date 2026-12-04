import Image from "next/image";
import { PRODUCT_TYPES } from "@/lib/format";

/** Product photo, or a quiet branded placeholder until a photo is uploaded. */
export default function ProductImage({ image, type, name, className = "" }: { image: string | null; type: string; name: string; className?: string }) {
  if (image)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt={name} className={`h-full w-full object-cover ${className}`} loading="lazy" />;
  return (
    <div className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-[#ebe5da] ${className}`} aria-label={name} role="img">
      <Image src="/logo-green.png" alt="" width={1338} height={618} className="h-auto w-[46%] max-w-[180px] opacity-25" />
      <span className="text-[10px] uppercase tracking-[0.22em] text-forest-900/35">{PRODUCT_TYPES[type] ?? "The Bouquets"}</span>
    </div>
  );
}
