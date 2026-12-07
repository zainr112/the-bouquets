"use client";
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { WhatsAppIcon } from "@/components/store/icons";

/** On a phone the invoice is laid out narrow. Its layout follows its own width, so a copy set 820px wide off screen gets the full A4 layout. */
function wideCopy(el: HTMLElement) {
  const c = el.cloneNode(true) as HTMLElement;
  c.removeAttribute("id");
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:fixed;left:-10000px;top:0;width:820px;max-width:none;margin:0;pointer-events:none";
  document.body.appendChild(c);
  return { el: c, done: () => c.remove() };
}

/** Turns the invoice on the page (#invoice-doc) into a PDF file. */
async function makePdf(name: string): Promise<File> {
  let el = document.getElementById("invoice-doc");
  if (!el) throw new Error("Invoice not found");
  let done = () => {};
  if (el.offsetWidth < 700) ({ el, done } = wideCopy(el));
  try {
    const [{ toJpeg }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
    const w = el.offsetWidth, h = el.offsetHeight;
    const img = await toJpeg(el, { quality: 0.92, pixelRatio: 2, backgroundColor: "#ffffff", style: { boxShadow: "none", margin: "0", position: "static", left: "0", top: "0" } });
    // A4 wide; as tall as the invoice needs, never shorter than A4.
    const pw = 210, ph = Math.max(297, (pw * h) / w);
    const pdf = new jsPDF({ unit: "mm", format: [pw, ph], orientation: "portrait", compress: true });
    pdf.addImage(img, "JPEG", 0, 0, pw, (pw * h) / w);
    return new File([pdf.output("blob")], `${name}.pdf`, { type: "application/pdf" });
  } finally {
    done();
  }
}

/**
 * Sends the invoice as a PDF. On phones it opens the share sheet with the PDF attached, so the admin picks WhatsApp and the customer.
 * Where files cannot be shared (most computers) it downloads the PDF and opens the customer's WhatsApp chat to attach it.
 * The PDF is made as soon as the page opens, so the tap shares straight away.
 */
export default function SendInvoicePdf({ number, phone, waUrl, text }: { number: string; phone: string; waUrl: string; text: string }) {
  const file = useRef<Promise<File> | null>(null);
  const [state, setState] = useState<"idle" | "making" | "downloaded" | "error">("idle");

  useEffect(() => {
    const go = () => { file.current ??= makePdf(number); file.current.catch(() => {}); };
    // Wait for fonts and the logo so the PDF matches the page.
    const t = setTimeout(() => (document.fonts?.ready ?? Promise.resolve()).then(go), 600);
    return () => clearTimeout(t);
  }, [number]);

  async function send() {
    setState("making");
    try {
      const f = await (file.current ??= makePdf(number));
      if (navigator.canShare?.({ files: [f] })) {
        try {
          await navigator.share({ files: [f], title: `Invoice ${number}`, text });
          setState("idle");
          return;
        } catch (e) {
          if ((e as Error).name === "AbortError") { setState("idle"); return; }
          // Share refused (e.g. it took too long after the tap): fall through to download.
        }
      }
      const url = URL.createObjectURL(f);
      const a = Object.assign(document.createElement("a"), { href: url, download: f.name });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
      window.open(waUrl, "_blank", "noopener");
      setState("downloaded");
    } catch {
      file.current = null;
      setState("error");
    }
  }

  return (
    <span className="relative inline-flex">
      <button type="button" onClick={send} disabled={state === "making"} className="btn bg-[#25D366] text-forest-950 hover:bg-[#2ee073] disabled:opacity-70">
        {state === "making" ? <Loader2 className="h-4 w-4 animate-spin" /> : <WhatsAppIcon className="h-4 w-4" />} Send PDF to customer
      </button>
      {state === "downloaded" && (
        <span role="status" className="absolute right-0 top-full z-10 mt-2 w-72 rounded-md bg-forest-900 px-4 py-3 text-xs leading-relaxed text-cream-50 shadow-lg">
          {number}.pdf is downloaded. Attach it in the WhatsApp chat with {phone} that just opened.{" "}
          <a href={waUrl} target="_blank" rel="noreferrer" className="underline">Open the chat again</a>
        </span>
      )}
      {state === "error" && (
        <span role="alert" className="absolute right-0 top-full z-10 mt-2 w-64 rounded-md bg-wine-700 px-4 py-3 text-xs text-white shadow-lg">
          Could not make the PDF. Try again, or use Print / Save PDF.
        </span>
      )}
    </span>
  );
}
