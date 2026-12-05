import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** Product photos live in the R2 bucket bound as `UPLOADS` and are served at /uploads/<key>. */
export const IMAGE_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

export function extOf(name: string) {
  const m = /\.[a-z0-9]+$/i.exec(name);
  return m ? m[0].toLowerCase() : "";
}

function bucket() {
  const { env } = getCloudflareContext();
  if (!env.UPLOADS) throw new Error("R2 binding `UPLOADS` is missing. Check wrangler.jsonc.");
  return env.UPLOADS;
}

/** Stores an uploaded image in R2 and returns its public path, or undefined if no file was sent. */
export async function saveImage(file: FormDataEntryValue | null) {
  if (!file || typeof file === "string" || file.size === 0) return undefined;
  const ext = extOf(file.name) || ".jpg";
  if (!IMAGE_TYPES[ext]) throw new Error("Please upload a JPG, PNG or WEBP image.");
  const key = crypto.randomUUID() + ext;
  await bucket().put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: IMAGE_TYPES[ext], cacheControl: "public, max-age=31536000, immutable" },
  });
  return `/uploads/${key}`;
}

export async function getImage(key: string) {
  return bucket().get(key);
}

/** Removes an uploaded image, given its /uploads/<key> path. Never throws. */
export async function deleteImage(path: string) {
  const key = path.startsWith("/uploads/") ? path.slice("/uploads/".length) : "";
  if (!key || key.includes("/")) return;
  try {
    await bucket().delete(key);
  } catch (e) {
    console.error("deleteImage", e);
  }
}
