"use client";
import { useEffect, useMemo, useState } from "react";
import { Send, Download, Copy, Check, Search, RotateCcw, MessageCircle } from "lucide-react";
import { rs, date } from "@/lib/format";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { setContactOptOut, deleteContact } from "@/app/admin/actions";

type C = { id: string; phone: string; name: string; source: string; orders: number; optedOut: boolean; lastOrder: string | null };
type P = { name: string; slug: string; price: number };
type V = { code: string; kind: string; value: number };

const SITE = "https://thebouquets.store";
const first = (n: string) => n.trim().split(/\s+/)[0] || "";

function templates(p?: P, v?: V) {
  const off = v ? (v.kind === "FLAT" ? `${rs(v.value)} off` : `${v.value}% off`) : "";
  return {
    "New arrival": `Hi {name}! 🌸 Something new just bloomed at The Bouquets: ${p ? `*${p.name}* (${rs(p.price)})` : "fresh bouquets and gifts"}.\n\n${p ? `${SITE}/product/${p.slug}` : `${SITE}/shop`}\n\nDelivery anywhere in Lahore. Reply here to order 💐`,
    "Sale": `Hi {name}! 🎀 Our sale is on at The Bouquets${off ? `: *${off}*` : ""}.${v ? `\nUse code *${v.code}* at checkout.` : ""}\n\n${SITE}/shop\n\nOffer for a limited time. Reply here if you need help choosing 💐`,
    "Occasion reminder": `Hi {name}! 🌷 A special day coming up? Order a bouquet, cake or gift box from The Bouquets and we'll deliver it with care anywhere in Lahore.\n\n${SITE}/trending\n\nReply here to order.`,
  };
}

export default function Broadcast({ contacts, products, vouchers }: { contacts: C[]; products: P[]; vouchers: V[] }) {
  const [product, setProduct] = useState(products[0]?.slug ?? "");
  const [voucher, setVoucher] = useState(vouchers[0]?.code ?? "");
  const p = products.find((x) => x.slug === product);
  const v = vouchers.find((x) => x.code === voucher);
  const [kind, setKind] = useState<keyof ReturnType<typeof templates>>("New arrival");
  const [msg, setMsg] = useState("");
  useEffect(() => { setMsg(templates(p, v)[kind]); }, [kind, product, voucher]); // eslint-disable-line react-hooks/exhaustive-deps

  // Which numbers this message has already been sent to (kept on this device, per message).
  const campaign = useMemo(() => { let h = 0; for (const ch of msg) h = (h * 31 + ch.charCodeAt(0)) | 0; return "tb-sent-" + h; }, [msg]);
  const [sent, setSent] = useState<string[]>([]);
  useEffect(() => { try { setSent(JSON.parse(localStorage.getItem(campaign) || "[]")); } catch { setSent([]); } }, [campaign]);
  const markSent = (id: string) => setSent((s) => { const n = s.includes(id) ? s : [...s, id]; localStorage.setItem(campaign, JSON.stringify(n)); return n; });

  const reachable = contacts.filter((c) => !c.optedOut);
  const queue = reachable.filter((c) => !sent.includes(c.id));
  const next = queue[0];
  const textFor = (c: C) => msg.replace(/\{name\}/g, first(c.name) || "there");
  const link = (c: C) => `https://wa.me/${c.phone}?text=${encodeURIComponent(textFor(c))}`;
  const open = (c: C) => { window.open(link(c), "_blank", "noopener"); markSent(c.id); };

  const [q, setQ] = useState("");
  const shown = contacts.filter((c) => (c.name + " " + c.phone).toLowerCase().includes(q.toLowerCase().replace(/^0/, "")));
  const [copied, setCopied] = useState(false);

  const vcf = () => {
    const body = reachable.map((c) => `BEGIN:VCARD\nVERSION:3.0\nFN:${(c.name || "Customer").replace(/[\n;,]/g, " ")} (The Bouquets)\nTEL;TYPE=CELL:+${c.phone}\nEND:VCARD`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([body], { type: "text/vcard" }));
    a.download = "the-bouquets-customers.vcf"; a.click();
  };
  const copyAll = () => navigator.clipboard.writeText(reachable.map((c) => "+" + c.phone).join("\n")).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); });

  return (
    <div className="space-y-8">
      <div className="card p-5 md:p-6">
        <h2 className="font-display text-2xl">Send an alert on WhatsApp</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {(Object.keys(templates()) as (keyof ReturnType<typeof templates>)[]).map((k) => (
            <button key={k} type="button" onClick={() => setKind(k)} className={`rounded-full px-4 py-2 text-[13px] ${kind === k ? "bg-forest-900 text-cream-100" : "bg-cream-100 text-forest-900/70"}`}>{k}</button>
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {kind === "New arrival" && (
            <div><label className="label">Product</label>
              <select value={product} onChange={(e) => setProduct(e.target.value)} className="field">{products.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select>
            </div>
          )}
          {kind === "Sale" && (
            <div><label className="label">Voucher</label>
              <select value={voucher} onChange={(e) => setVoucher(e.target.value)} className="field">
                <option value="">No code</option>
                {vouchers.map((x) => <option key={x.code} value={x.code}>{x.code}</option>)}
              </select>
            </div>
          )}
        </div>
        <label className="label mt-4">Message <span className="font-normal normal-case text-forest-900/45">({"{name}"} becomes each customer&apos;s first name)</span></label>
        <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={7} className="field font-[inherit]" />

        <div className="mt-5 rounded-2xl bg-blush-100 p-4 md:p-5">
          {reachable.length === 0 ? (
            <p className="text-sm text-forest-900/60">No numbers yet. They appear here as orders come in.</p>
          ) : next ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex-1 text-sm">
                <div className="font-medium">Sent to {reachable.length - queue.length} of {reachable.length}</div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white"><div className="h-full bg-forest-700 transition-all" style={{ width: `${((reachable.length - queue.length) / reachable.length) * 100}%` }} /></div>
                <div className="mt-2 text-forest-900/60">Next: <b className="text-forest-900">{next.name || "Customer"}</b> · +{next.phone}</div>
              </div>
              <button type="button" onClick={() => open(next)} className="btn-primary py-3.5"><Send className="h-4 w-4" /> Send to next customer</button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <Check className="h-5 w-5 text-forest-700" /> <span className="font-medium">Sent to all {reachable.length} customers.</span>
              <button type="button" onClick={() => { localStorage.removeItem(campaign); setSent([]); }} className="ml-auto inline-flex items-center gap-1.5 text-forest-700 underline underline-offset-4"><RotateCcw className="h-3.5 w-3.5" /> Start again</button>
            </div>
          )}
          <p className="mt-3 text-[12px] leading-relaxed text-forest-900/55">
            Each tap opens WhatsApp with the message ready. Press send there, come back and tap again for the next one. WhatsApp doesn&apos;t let a website send to everyone in one go.
          </p>
        </div>

        <div className="mt-5 border-t border-forest-900/10 pt-5">
          <div className="text-sm font-medium">Want one tap for everyone? Use a WhatsApp Business broadcast list</div>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-[13px] text-forest-900/65">
            <li>Download the contacts file below on your phone and open it to save all the numbers.</li>
            <li>In WhatsApp Business: ⋮ → New broadcast → select all → create. Do this once, then add new customers over time.</li>
            <li>Paste the message above into the broadcast. Only people who have saved your number receive broadcasts.</li>
          </ol>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={vcf} className="btn border border-forest-900/15 bg-white text-sm"><Download className="h-4 w-4" /> Download contacts (.vcf)</button>
            <button type="button" onClick={copyAll} className="btn border border-forest-900/15 bg-white text-sm">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Copy all numbers</button>
            <button type="button" onClick={() => navigator.clipboard.writeText(msg.replace(/\{name\}/g, "").replace(/Hi !/, "Hi!"))} className="btn border border-forest-900/15 bg-white text-sm"><Copy className="h-4 w-4" /> Copy message</button>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-forest-900/10 p-4">
          <h2 className="font-display text-2xl">All numbers</h2>
          <div className="relative ml-auto w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-900/40" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or number" className="field py-2 pl-9" />
          </div>
        </div>
        <ul className="divide-y divide-forest-900/10">
          {shown.map((c) => (
            <li key={c.id} className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 ${c.optedOut ? "opacity-50" : ""}`}>
              <div className="min-w-0 flex-1 basis-48">
                <div className="font-medium">{c.name || "No name"} {sent.includes(c.id) && <span className="ml-1 text-xs text-forest-600">✓ sent</span>}</div>
                <div className="text-xs text-forest-900/55">+{c.phone} · {c.source || "Order"} · {c.orders} {c.orders === 1 ? "order" : "orders"}{c.lastOrder ? ` · last ${date(c.lastOrder)}` : ""}{c.optedOut ? " · no messages" : ""}</div>
              </div>
              {!c.optedOut && <button type="button" onClick={() => open(c)} className="btn border border-forest-900/15 bg-cream-100 px-3 py-2 text-sm"><MessageCircle className="h-4 w-4" /> Send</button>}
              <form action={setContactOptOut.bind(null, c.id, !c.optedOut)}>
                <button className="px-2 py-2 text-xs text-forest-900/60 underline underline-offset-4">{c.optedOut ? "Send messages again" : "Stop messages"}</button>
              </form>
              <form action={deleteContact.bind(null, c.id)}>
                <ConfirmButton message={`Remove ${c.name || "+" + c.phone} from the list?`} className="px-2 py-2 text-xs text-rose-700 underline underline-offset-4">Remove</ConfirmButton>
              </form>
            </li>
          ))}
          {!shown.length && <li className="px-4 py-10 text-center text-sm text-forest-900/50">No numbers found.</li>}
        </ul>
      </div>
    </div>
  );
}
