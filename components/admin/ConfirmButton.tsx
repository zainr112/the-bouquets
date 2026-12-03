"use client";
export default function ConfirmButton({ message, children, className }: { message: string; children: React.ReactNode; className?: string }) {
  return (
    <button className={className ?? "btn border border-rose-700/30 text-rose-700 hover:bg-rose-700 hover:text-white"}
      onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
