/** Shown the moment a portal page is tapped, while it loads: a quiet outline of a page instead of a big spinner. */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse">
      <div className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden lg:left-64"><div className="tb-loadbar h-full w-1/3 bg-blush-300" /></div>
      <div className="h-9 w-56 rounded-lg bg-forest-900/10" />
      <div className="mt-3 h-4 w-72 rounded bg-forest-900/[0.07]" />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="h-24 rounded-2xl bg-white/70" />)}
      </div>
      <div className="mt-6 space-y-2 rounded-2xl bg-white/70 p-5">
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-5 rounded bg-forest-900/[0.06]" />)}
      </div>
    </div>
  );
}
