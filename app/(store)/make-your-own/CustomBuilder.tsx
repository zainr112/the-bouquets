"use client";
import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { waLink, todayISO } from "@/lib/format";
import { WhatsAppIcon } from "@/components/store/icons";
import BouquetDesigner, { describe, EMPTY_DESIGN, type Design } from "./BouquetDesigner";

const KINDS = ["Bouquet", "Gift basket", "Gift box", "Cake", "Bouquet + cake", "Not sure yet"];
const BUDGETS = ["Under Rs. 3,000", "Rs. 3,000 – 6,000", "Rs. 6,000 – 10,000", "Rs. 10,000 – 20,000", "Rs. 20,000+"];
const COLOURS: [string, string][] = [
  ["Blush & pink", "#E9B9B6"], ["Classic red", "#A8323E"], ["White & ivory", "#F4EFE4"], ["Pastels", "#D8CFE6"],
  ["Sunny yellow", "#F2C14E"], ["Peach & coral", "#F1A98C"], ["Purple & lilac", "#9C7BB5"], ["Surprise me", "conic-gradient(#E9B9B6,#F2C14E,#9C7BB5,#A8323E,#E9B9B6)"],
];

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className={`flex items-center gap-2 rounded-[3px] border px-4 py-2.5 text-[14px] transition ${on ? "border-forest-900 bg-forest-900 text-cream-50" : "border-forest-900/20 bg-white hover:border-forest-900/50"}`}>
      {on && <Check className="h-3.5 w-3.5" />}{children}
    </button>
  );
}

function Block({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line py-9">
      <div className="mb-6 flex items-baseline gap-4">
        <span className="font-display text-[20px] text-stone-500">0{n}</span>
        <div>
          <legend className="font-display text-[26px] leading-tight">{title}</legend>
          {hint && <p className="mt-1 text-sm text-forest-900/55">{hint}</p>}
        </div>
      </div>
      {children}
    </fieldset>
  );
}

export default function CustomBuilder({ occasions, whatsapp, areas }: { occasions: string[]; whatsapp: string; areas: string[] }) {
  const [kinds, setKinds] = useState<string[]>([]);
  const [occasion, setOccasion] = useState("");
  const [budget, setBudget] = useState("");
  const [colours, setColours] = useState<string[]>([]);
  const [items, setItems] = useState("");
  const [itemsBy, setItemsBy] = useState<"me" | "you" | "">("");
  const [date, setDate] = useState("");
  const [area, setArea] = useState("");
  const [recipient, setRecipient] = useState("");
  const [card, setCard] = useState("");
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [design, setDesign] = useState<Design>(EMPTY_DESIGN);
  const wantsBouquet = !kinds.length || kinds.some((k) => k.startsWith("Bouquet") || k === "Not sure yet");

  const toggle = (arr: string[], set: (v: string[]) => void, v: string) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const message = useMemo(() => {
    const bullets = [
      kinds.length ? `• What: ${kinds.join(", ")}` : "",
      wantsBouquet && design.picks.length ? `• Bouquet design: ${describe(design)}` : "",
      occasion && `• Occasion: ${occasion}`,
      budget && `• Budget: ${budget}`,
      colours.length ? `• Colours: ${colours.join(", ")}` : "",
      items && `• Include: ${items}`,
      itemsBy && `• Items: ${itemsBy === "me" ? "I'll drop them off / send them to you" : "Please source them for me"}`,
      date && `• Delivery date: ${new Date(date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}`,
      area && `• Area: ${area}, Lahore`,
      recipient && `• For: ${recipient}`,
      card && `• Card message: "${card}"`,
      notes && `• Notes: ${notes}`,
    ].filter(Boolean);
    return [`Hi The Bouquets, I'd like to place a custom order.`, bullets.join("\n"), name ? `From ${name}` : ""].filter(Boolean).join("\n\n");
  }, [kinds, occasion, budget, colours, items, itemsBy, date, area, recipient, card, notes, name, design, wantsBouquet]);

  const filled = [kinds.length, occasion, budget, colours.length, date, area].filter(Boolean).length;
  const today = todayISO();

  return (
    <section className="container-x grid gap-12 pb-24 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <Block n={1} title="What should we make?" hint="Pick as many as you like.">
          <div className="flex flex-wrap gap-2">{KINDS.map((k) => <Chip key={k} on={kinds.includes(k)} onClick={() => toggle(kinds, setKinds, k)}>{k}</Chip>)}</div>
        </Block>
        {wantsBouquet && (
          <Block n={2} title="Design your bouquet" hint="Optional. Pick flowers, wrap and ribbon and watch it come together. We match it as closely as the season's flowers allow.">
            <BouquetDesigner d={design} set={setDesign} />
          </Block>
        )}
        <Block n={3} title="What's the occasion?">
          <div className="flex flex-wrap gap-2">{[...occasions, "Other"].map((o) => <Chip key={o} on={occasion === o} onClick={() => setOccasion(occasion === o ? "" : o)}>{o}</Chip>)}</div>
        </Block>
        <Block n={4} title="Budget" hint="Roughly. We'll suggest what works best within it.">
          <div className="flex flex-wrap gap-2">{BUDGETS.map((b) => <Chip key={b} on={budget === b} onClick={() => setBudget(budget === b ? "" : b)}>{b}</Chip>)}</div>
        </Block>
        <Block n={5} title="Colours & mood">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {COLOURS.map(([c, sw]) => {
              const on = colours.includes(c);
              return (
                <button key={c} type="button" onClick={() => toggle(colours, setColours, c)}
                  className={`flex items-center gap-3 rounded-[3px] border p-3 text-left text-[14px] transition ${on ? "border-forest-900 bg-white" : "border-forest-900/15 bg-white/60 hover:border-forest-900/40"}`}>
                  <span className={`h-6 w-6 shrink-0 rounded-full ring-1 ring-forest-900/15 ${on ? "outline outline-2 outline-offset-2 outline-forest-900" : ""}`} style={{ background: sw }} />
                  {c}
                </button>
              );
            })}
          </div>
        </Block>
        <Block n={6} title="Anything to put inside?" hint="Chocolates, perfume, a teddy, cash for a money bouquet, their favourite snacks…">
          <textarea className="field min-h-24" placeholder="e.g. 2 Ferrero boxes, a small teddy and a Dior lip gloss" value={items} onChange={(e) => setItems(e.target.value)} />
          <div className="mt-3 flex flex-wrap gap-2">
            <Chip on={itemsBy === "me"} onClick={() => setItemsBy(itemsBy === "me" ? "" : "me")}>I&rsquo;ll give you the items</Chip>
            <Chip on={itemsBy === "you"} onClick={() => setItemsBy(itemsBy === "you" ? "" : "you")}>Please source them for me</Chip>
          </div>
        </Block>
        <Block n={7} title="Delivery" hint="We deliver within Lahore only.">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Date</label><input type="date" min={today} className="field" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div>
              <label className="label">Area</label>
              <select className="field" value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="">Select area</option>
                {areas.map((a) => <option key={a}>{a}</option>)}
                <option>Other</option>
              </select>
            </div>
            <div><label className="label">Who is it for?</label><input className="field" placeholder="e.g. My mother, Ayesha" value={recipient} onChange={(e) => setRecipient(e.target.value)} /></div>
            <div><label className="label">Your name</label><input className="field" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div className="sm:col-span-2"><label className="label">Card message</label><input className="field" placeholder="Happy birthday, love you always" value={card} onChange={(e) => setCard(e.target.value)} /></div>
            <div className="sm:col-span-2"><label className="label">Anything else?</label><textarea className="field min-h-24" placeholder="Inspiration, allergies, surprise timing…" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          </div>
        </Block>
      </div>

      <aside className="lg:pt-9">
        <div className="sticky top-28 border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <div className="eyebrow text-stone-500">Your brief</div>
            <div className="text-[12px] text-stone-500">{filled}/6 completed</div>
          </div>
          <pre className="max-h-[50vh] overflow-auto whitespace-pre-wrap px-6 py-5 font-sans text-[14px] leading-relaxed text-forest-900/85">{message}</pre>
          <div className="border-t border-line p-6">
            <a href={waLink(whatsapp, message)} target="_blank" rel="noreferrer" className="btn-primary w-full py-4">
              <WhatsAppIcon className="h-4 w-4" /> Send on WhatsApp
            </a>
            <p className="mt-3 text-center text-[12px] text-stone-500">Opens WhatsApp with this brief. You can attach reference photos there.</p>
          </div>
        </div>
      </aside>
    </section>
  );
}
