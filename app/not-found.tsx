import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-cream-100 px-5 text-center">
      <div>
        <div className="font-display text-[9rem] italic leading-none text-forest-600/30">404</div>
        <h1 className="text-4xl">This page has wilted.</h1>
        <Link href="/" className="btn-primary mt-8">Back to the shop</Link>
      </div>
    </div>
  );
}
