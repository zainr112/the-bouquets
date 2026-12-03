"use client";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { LAHORE_AREAS, waLink, todayISO } from "@/lib/format";
import { WhatsAppIcon } from "@/components/store/icons";

const KINDS = ["Bouquet", "Gift basket", "Gift box", "Cake", "Bouquet + cake", "Not sure yet"];
const BUDGETS = ["Under Rs. 3,000", "Rs. 3,000 – 6,000", "Rs. 6,000 – 10,000", "Rs. 10,000 – 20,000", "Rs. 20,000+"];
const COLOURS: [string, string][] = [
  ["Blush & pink", "#E9B9B6"], ["Classic red", "#A8323E"], ["White & ivory", "#F4EFE4"], ["Pastels", "#D8CFE6"],
  ["Sunny yellow", "#F2C14E"], ["Peach & coral", "#F1A98C"], ["Purple & lilac", "#9C7BB5"], ["Surprise me", "conic-gradient(#E9B9B6,#F2C14E,#9C7BB5,#A8323E,#E9B9B6)"],
];

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition duration-300 ${on ? "border-forest-800 bg-forest-800 text-cream-100" : "border-forest-900/15 bg-cream-50 hover:border-forest-900/40"}`}>
      {on && <Check className="h-3.5 w-3.5" />}{children}
    </button>
  );
}

function Block({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <motion.fieldset initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="border-t border-forest-900/10 py-10">
      <div className="mb-6 flex items-baseline gap-4">
        <span className="font-display text-2xl italic text-blush-500">0{n}</span>
        <div>
          <legend className="font-display text-3xl">{title}</legend>
          {hint && <p className="mt-1 text-sm text-forest-900/55">{hint}</p>}
        </div>
      </div>
      {children}
    </motion.fieldset>
  );
}

export default function CustomBuilder({ occasions, whatsapp }: { occasions: string[]; whatsapp: string }) {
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

  const toggle = (arr: string[], set: (v: string[]) => void, v: string) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const message = useMemo(() => {
    const bullets = [
      kinds.length ? `• What: ${kinds.join(", ")}` : "",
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
    return [`Hi The Bouquets! 🌸 I'd like a custom order.`, bullets.join("\n"), name ? `— ${name}` : ""].filter(Boolean).join("\n\n");
  }, [kinds, occasion, budget, colours, items, itemsBy, date, area, recipient, card, notes, name]);

  const filled = [kinds.length, occasion, budget, colours.length, date, area].filter(Boolean).length;
  const today = todayISO();

  return (
    <section className="mx-auto grid max-w-7xl gap-12 px-5 pb-28 md:px-8 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <Block n={1} title="What should we make?" hint="Pick as many as you like.">
          <div className="flex flex-wrap gap-2">{KINDS.map((k) => <Chip key={k} on={kinds.includes(k)} onClick={() => toggle(kinds, setKinds, k)}>{k}</Chip>)}</div>
        </Block>
        <Block n={2} title="What's the occasion?">
          <div className="flex flex-wrap gap-2">{[...occasions, "Other"].map((o) => <Chip key={o} on={occasion === o} onClick={() => setOccasion(occasion === o ? "" : o)}>{o}</Chip>)}</div>
        </Block>
        <Block n={3} title="Budget" hint="Roughly — we'll suggest what works best within it.">
          <div className="flex flex-wrap gap-2">{BUDGETS.map((b) => <Chip key={b} on={budget === b} onClick={() => setBudget(budget === b ? "" : b)}>{b}</Chip>)}</div>
        </Block>
        <Block n={4} title="Colours & mood">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {COLOURS.map(([c, sw]) => {
              const on = colours.includes(c);
              return (
                <button key={c} type="button" onClick={() => toggle(colours, setColours, c)}
                  className={`flex flex-col items-center gap-3 rounded-2xl border p-4 text-sm transition ${on ? "border-forest-800 bg-forest-800/5" : "border-forest-900/10 bg-cream-50 hover:border-forest-900/30"}`}>
                  <motion.span animate={{ scale: on ? 1.12 : 1 }} className="h-10 w-10 rounded-full ring-1 ring-forest-900/10" style={{ background: sw }} />
                  {c}
                </button>
              );
            })}
          </div>
        </Block>
        <Block n={5} title="Anything to put inside?" hint="Chocolates, perfume, a teddy, cash for a money bouquet, their favourite snacks…">
          <textarea className="field min-h-24" placeholder="e.g. 2 Ferrero boxes, a small teddy and a Dior lip gloss" value={items} onChange={(e) => setItems(e.target.value)} />
          <div className="mt-3 flex flex-wrap gap-2">
            <Chip on={itemsBy === "me"} onClick={() => setItemsBy(itemsBy === "me" ? "" : "me")}>I&rsquo;ll give you the items</Chip>
            <Chip on={itemsBy === "you"} onClick={() => setItemsBy(itemsBy === "you" ? "" : "you")}>Please source them for me</Chip>
          </div>
        </Block>
        <Block n={6} title="Delivery" hint="We deliver within Lahore only.">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Date</label><input type="date" min={today} className="field" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div>
              <label className="label">Area</label>
              <select className="field" value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="">Select area</option>
                {LAHORE_AREAS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </div>
            <div><label className="label">Who is it for?</label><input className="field" placeholder="e.g. My mother, Ayesha" value={recipient} onChange={(e) => setRecipient(e.target.value)} /></div>
            <div><label className="label">Your name</label><input className="field" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div className="sm:col-span-2"><label className="label">Card message</label><input className="field" placeholder="Happy birthday, love you always" value={card} onChange={(e) => setCard(e.target.value)} /></div>
            <div className="sm:col-span-2"><label className="label">Anything else?</label><textarea className="field min-h-24" placeholder="Inspiration, allergies, surprise timing…" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          </div>
        </Block>
      </div>

      <aside className="lg:pt-10">
        <div className="sticky top-24 overflow-hidden rounded-[28px] bg-forest-900 text-cream-100">
          <div className="flex items-center justify-between px-7 pt-7">
            <div className="eyebrow text-blush-300">Your message</div>
            <div className="flex gap-1">{Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className={`h-1.5 w-5 rounded-full transition-colors duration-500 ${i < filled ? "bg-blush-300" : "bg-cream-100/15"}`} />
            ))}</div>
          </div>
          <div className="m-5 rounded-2xl rounded-tl-sm bg-[#DCF8C6] p-5 text-[14px] leading-relaxed text-[#1f2c22] shadow-inner">
            <pre className="whitespace-pre-wrap font-sans">{message}</pre>
          </div>
          <div className="px-7 pb-7">
            <a href={waLink(whatsapp, message)} target="_blank" rel="noreferrer" className="btn w-full bg-[#25D366] py-4 text-[15px] text-forest-950 hover:bg-[#2ee073]">
              <WhatsAppIcon className="h-5 w-5" /> Send on WhatsApp
            </a>
            <p className="mt-4 text-center text-xs text-cream-100/50">Opens WhatsApp with this message ready to send. You can attach inspiration photos there.</p>
          </div>
        </div>
      </aside>
    </section>
  );
}
