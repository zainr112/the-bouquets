"use client";
import { useFormStatus } from "react-dom";

function Box({ pos, max, name }: { pos: number; max: number; name: string }) {
  const { pending } = useFormStatus();
  return (
    <input
      name="pos" type="number" inputMode="numeric" min={1} max={max} defaultValue={pos} key={pos} disabled={pending}
      aria-label={`Place of ${name}`} title="Type a place and press Enter"
      onFocus={(e) => e.currentTarget.select()}
      onBlur={(e) => { if (!pending && Number(e.currentTarget.value) !== pos && e.currentTarget.value) e.currentTarget.form?.requestSubmit(); }}
      className="h-10 w-14 rounded-md border border-forest-900/20 bg-white text-center text-sm tabular-nums focus:border-forest-900/60 focus:outline-none disabled:opacity-50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
    />
  );
}

/** The place number of a trending product. Change it and press Enter (or tap away) to move the product there. */
export default function TrendingPosition({ action, pos, max, name }: { action: (fd: FormData) => Promise<void>; pos: number; max: number; name: string }) {
  return (
    <form action={action} className="shrink-0">
      <Box pos={pos} max={max} name={name} />
    </form>
  );
}
