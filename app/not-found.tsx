import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center bg-cream-100 px-5 text-center">
      <div>
        <div className="eyebrow text-stone-500">Error 404</div>
        <h1 className="mt-4 text-[40px] md:text-[52px]">Page not found</h1>
        <p className="mt-3 text-[15px] text-forest-900/65">The page you are looking for has moved or no longer exists.</p>
        <Link href="/" className="btn-primary mt-8 px-8 py-4">Return to the shop</Link>
      </div>
    </div>
  );
}
