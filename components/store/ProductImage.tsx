import Image from "next/image";
import { PRODUCT_TYPES, photoSrcSet, sized } from "@/lib/format";

/** Product photo, or a quiet branded placeholder until a photo is uploaded. */
export default function ProductImage({ image, type, name, className = "", sizes = "(max-width: 768px) 50vw, 25vw", eager = false }: { image: string | null; type: string; name: string; className?: string; sizes?: string; eager?: boolean }) {
  if (image)
    // Resized WebP copies (see the /uploads route), so phones don't download the photo at its full upload size.
    // Photos further down ask for low priority, so on a slow connection the page's code and fonts arrive first.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={sized(image, 800)} srcSet={photoSrcSet(image)} sizes={sizes} alt={name} className={`h-full w-full object-cover ${className}`} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "low"} decoding="async" />;
  return (
    <div className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-[#ebe5da] ${className}`} aria-label={name} role="img">
      <Image src="/logo-green.png" alt="" width={1338} height={618} className="h-auto w-[46%] max-w-[180px] opacity-25" />
      <span className="text-[10px] uppercase tracking-[0.22em] text-forest-900/35">{PRODUCT_TYPES[type] ?? "The Bouquets"}</span>
    </div>
  );
}
