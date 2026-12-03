import ProductArt from "./ProductArt";

export default function ProductImage({ image, type, name, className = "" }: { image: string | null; type: string; name: string; className?: string }) {
  if (image)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt={name} className={`h-full w-full object-cover ${className}`} loading="lazy" />;
  return <ProductArt type={type} seed={name} className={`h-full w-full ${className}`} />;
}
