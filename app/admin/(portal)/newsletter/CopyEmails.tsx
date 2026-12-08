"use client";
import { useState } from "react";

/** Copies every active subscriber's email, comma separated, for pasting into an email's BCC. */
export default function CopyEmails({ emails }: { emails: string[] }) {
  const [copied, setCopied] = useState(false);
  if (!emails.length) return null;
  return (
    <button type="button" className="btn border border-forest-900/25 hover:border-forest-900/60"
      onClick={async () => { await navigator.clipboard.writeText(emails.join(", ")); setCopied(true); setTimeout(() => setCopied(false), 2500); }}>
      {copied ? `Copied ${emails.length} emails` : "Copy all emails"}
    </button>
  );
}
