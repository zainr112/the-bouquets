export default function Marquee({ items, dark = true }: { items: string[]; dark?: boolean }) {
  const row = [...items, ...items];
  return (
    <div className={`overflow-hidden py-6 ${dark ? "bg-forest-800 text-cream-100" : "bg-blush-200 text-forest-900"}`}>
      <div className="animate-marquee flex w-max items-center gap-10 whitespace-nowrap">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-3xl italic md:text-4xl">
            {t} <span className="text-lg not-italic text-blush-300">✿</span>
          </span>
        ))}
      </div>
    </div>
  );
}
