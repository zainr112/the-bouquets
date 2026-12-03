"use client";
import { useState } from "react";
import { ImagePlus } from "lucide-react";

export default function ImageInput({ current }: { current: string | null }) {
  const [preview, setPreview] = useState<string | null>(current);
  return (
    <label className="group relative block aspect-[4/5] cursor-pointer overflow-hidden rounded-xl border-2 border-dashed border-forest-900/15 bg-cream-50 transition hover:border-forest-700">
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-forest-900/45"><ImagePlus className="h-8 w-8" strokeWidth={1.3} /><span className="text-sm">Upload photo</span></div>
      )}
      <input type="file" name="image" accept="image/jpeg,image/png,image/webp" className="sr-only"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) setPreview(URL.createObjectURL(f)); }} />
    </label>
  );
}
