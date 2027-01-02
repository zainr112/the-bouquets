"use client";
import { useState } from "react";
import { Check, Share2 } from "lucide-react";

/** Shares the product with the phone's share sheet, or copies the link where there is none. */
export default function ShareButton({ title, className = "" }: { title: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" aria-label="Share" className={className}
      onClick={async () => {
        const url = window.location.href;
        try {
          if (navigator.share) { await navigator.share({ title, url }); return; }
          await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1600);
        } catch {}
      }}>
      {copied ? <Check className="h-4 w-4" strokeWidth={1.8} /> : <Share2 className="h-4 w-4" strokeWidth={1.6} />}
    </button>
  );
}
