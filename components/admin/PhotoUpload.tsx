"use client";
import { useRef, useState, useTransition } from "react";
import { Loader2, Upload } from "lucide-react";

/** Shrinks a phone photo to at most 1000px wide, saved as WEBP, so uploads stay small. */
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 1000 / bmp.width, 1250 / bmp.height);
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.8));
    return blob ? new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" }) : file;
  } catch {
    return file;
  }
}

export default function PhotoUpload({ action, products = [] }: { action: (fd: FormData) => Promise<void>; products?: { id: string; name: string }[] }) {
  const [pending, start] = useTransition();
  const [count, setCount] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  return (
    <form ref={form} className={`grid gap-3 sm:items-end ${products.length ? "sm:grid-cols-[1fr_1fr_1fr_auto]" : "sm:grid-cols-[1fr_1fr_auto]"}`}
      onSubmit={(e) => {
        e.preventDefault();
        const raw = new FormData(e.currentTarget);
        start(async () => {
          const fd = new FormData();
          fd.set("caption", String(raw.get("caption") ?? ""));
          fd.set("productId", String(raw.get("productId") ?? ""));
          for (const f of raw.getAll("photos")) if (f instanceof File && f.size) fd.append("photos", await shrink(f));
          await action(fd);
          form.current?.reset();
          setCount(0);
        });
      }}>
      <div>
        <label className="label">Photos (up to 12)</label>
        <input name="photos" type="file" accept="image/*" multiple required className="field py-2" onChange={(e) => setCount(e.target.files?.length ?? 0)} />
      </div>
      <div><label className="label">Caption (optional)</label><input name="caption" className="field" placeholder="e.g. Ayesha's birthday surprise" maxLength={80} /></div>
      {products.length > 0 && (
        <div><label className="label">Product (optional)</label>
          <select name="productId" className="field" defaultValue=""><option value="">Not a specific product</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        </div>
      )}
      <button disabled={pending || !count} className="btn-primary">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Upload className="h-4 w-4" /> Upload</>}</button>
    </form>
  );
}
