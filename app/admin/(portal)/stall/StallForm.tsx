"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, Wand2 } from "lucide-react";
import { rs } from "@/lib/format";
import { saveStall } from "@/app/admin/actions";
import type { Special, StallConfig } from "@/lib/stall";
import { THEME_CHOICES } from "@/lib/seasons";

type Product = { id: string; name: string; price: number; trending: boolean };

function Field({ label, name, value, hint }: { label: string; name: string; value: string; hint?: string }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input name={name} defaultValue={value} className="field" />
      {hint && <p className="mt-1 text-xs text-forest-900/45">{hint}</p>}
    </div>
  );
}

export default function StallForm({ config, products, autoShelf }: { config: StallConfig; products: Product[]; autoShelf: string[] }) {
  const [shelf, setShelf] = useState<string[]>(config.shelf.length ? config.shelf : []);
  const [specials, setSpecials] = useState<Special[]>(config.specials);
  const byId = (id: string) => products.find((p) => p.id === id);
  const shownShelf = shelf.length ? shelf : autoShelf;

  const move = (i: number, d: number) => setShelf((s) => { const n = [...s]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; });
  const setSpecial = (i: number, patch: Partial<Special>) => setSpecials((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <form action={saveStall} className="grid max-w-5xl gap-6 lg:grid-cols-2">
      <input type="hidden" name="shelf" value={JSON.stringify(shelf)} />
      <input type="hidden" name="specials" value={JSON.stringify(specials)} />

      {/* Shelf */}
      <div className="card p-6 lg:col-span-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl">On the cart</h2>
            <p className="mt-1 text-sm text-forest-900/55">Pick up to 4 products. Leave empty to show your latest trending products automatically.</p>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="show" defaultChecked={config.show} className="h-4 w-4 accent-forest-800" /> Show the flower cart on the home page</label>
        </div>

        {!shelf.length && (
          <div className="mt-4 rounded-xl bg-butter-100 px-4 py-3 text-sm text-forest-900/70">
            Automatic: showing {autoShelf.length ? autoShelf.map((id) => byId(id)?.name).filter(Boolean).join(", ") : "no products yet. Mark some as trending"}.
          </div>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {shelf.map((id, i) => {
            const p = byId(id);
            return (
              <div key={id + i} className="rounded-2xl border border-forest-900/10 bg-cream-50 p-4">
                <div className="eyebrow text-forest-900/40">Spot {i + 1}</div>
                <select value={id} onChange={(e) => setShelf((s) => s.map((x, j) => (j === i ? e.target.value : x)))} className="field mt-2 py-2 sm:text-sm">
                  {products.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
                <div className="mt-2 text-sm text-forest-900/60">{p ? rs(p.price) : "Product removed"}</div>
                <div className="mt-3 flex items-center gap-1">
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-forest-900/5 disabled:opacity-30" aria-label="Move left"><ArrowUp className="h-4 w-4 -rotate-90" /></button>
                  <button type="button" disabled={i === shelf.length - 1} onClick={() => move(i, 1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-forest-900/5 disabled:opacity-30" aria-label="Move right"><ArrowDown className="h-4 w-4 -rotate-90" /></button>
                  {p && <Link href={`/admin/products/${p.id}`} className="ml-auto grid h-8 w-8 place-items-center rounded-full hover:bg-forest-900/5" title="Edit product"><Pencil className="h-4 w-4" /></Link>}
                  <button type="button" onClick={() => setShelf((s) => s.filter((_, j) => j !== i))} className={`grid h-8 w-8 place-items-center rounded-full text-forest-900/50 hover:bg-blush-200 hover:text-rose-700 ${p ? "" : "ml-auto"}`} aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            );
          })}
          {shelf.length < 4 && products.length > 0 && (
            <button type="button" onClick={() => setShelf((s) => [...s, (shownShelf.find((id) => !s.includes(id)) ?? products.find((p) => !s.includes(p.id))?.id ?? products[0].id)])}
              className="grid min-h-36 place-items-center rounded-2xl border-2 border-dashed border-forest-900/15 text-sm font-medium text-forest-700 hover:border-forest-900/35">
              <span className="flex items-center gap-2"><Plus className="h-4 w-4" /> Add a product</span>
            </button>
          )}
        </div>
      </div>

      {/* Chalkboard */}
      <div className="card space-y-4 p-6">
        <h2 className="font-display text-2xl">Specials board</h2>
        <Field label="Title" name="specialsTitle" value={config.specialsTitle} />
        <div>
          <div className="flex items-center justify-between">
            <span className="label mb-0">Specials</span>
            <button type="button" onClick={() => setSpecials(shownShelf.slice(0, 3).map((id) => byId(id)).filter(Boolean).map((p) => ({ name: p!.name, price: p!.price })))}
              className="flex items-center gap-1.5 text-xs font-medium text-forest-700 hover:underline"><Wand2 className="h-3.5 w-3.5" /> Fill from cart</button>
          </div>
          {specials.length === 0 && <p className="mt-2 rounded-xl bg-cream-50 px-4 py-3 text-sm text-forest-900/55">Empty: the board lists the products on the cart.</p>}
          <div className="mt-2 space-y-2">
            {specials.map((x, i) => (
              <div key={i} className="grid grid-cols-[1fr_110px_36px] items-center gap-2">
                <input value={x.name} onChange={(e) => setSpecial(i, { name: e.target.value })} placeholder="e.g. Rose & bento combo" className="field py-2" aria-label="Special name" />
                <input type="number" min={0} value={x.price} onChange={(e) => setSpecial(i, { price: Number(e.target.value) })} className="field py-2" aria-label="Price" />
                <button type="button" onClick={() => setSpecials((s) => s.filter((_, j) => j !== i))} className="grid h-9 w-9 place-items-center rounded-full text-forest-900/45 hover:bg-blush-200 hover:text-rose-700" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          {specials.length < 8 && (
            <button type="button" onClick={() => setSpecials((s) => [...s, { name: "", price: 0 }])} className="mt-3 flex items-center gap-2 text-sm font-medium text-forest-700"><Plus className="h-4 w-4" /> Add a special</button>
          )}
        </div>
      </div>

      {/* Words */}
      <div className="card space-y-4 p-6">
        <h2 className="font-display text-2xl">Sign &amp; words</h2>
        <p className="text-sm text-forest-900/55">Urdu or English both work. The word ریڑھی in the heading turns green.</p>
        <Field label="Heading above the cart" name="title" value={config.title} hint="Leave empty to hide it." />
        <Field label="Sign board" name="sign" value={config.sign} />
        <Field label="Small line on the sign" name="tagline" value={config.tagline} />
        <Field label="Big line on the cart" name="headline" value={config.headline} />
        <Field label="Second line on the cart" name="headlineAccent" value={config.headlineAccent} />
        <Field label="Button on each flower" name="bellText" value={config.bellText} hint="Adds that flower to the bag." />
        <div>
          <label className="label">Seasonal look</label>
          <select name="theme" defaultValue={config.theme} className="field">
            {THEME_CHOICES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <p className="mt-1 text-xs text-forest-900/45">Changes the cart&rsquo;s colours and adds a badge and decorations for the season.</p>
        </div>
      </div>

      <div className="flex items-center gap-3 lg:col-span-2">
        <button className="btn-primary px-8 py-3.5">Save flower cart</button>
        <Link href="/#stall" target="_blank" className="btn-ghost">View on site</Link>
      </div>
    </form>
  );
}
