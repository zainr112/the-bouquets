import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getImage, extOf, IMAGE_TYPES } from "@/lib/uploads";
import { PHOTO_WIDTHS } from "@/lib/format";

/** The parts of Cloudflare's Images binding (bound as `IMAGES` in wrangler.jsonc) that resizing needs. */
type Images = {
  input(stream: ReadableStream): {
    transform(o: { width: number; fit?: "scale-down" }): { output(o: { format: "image/webp"; quality?: number }): Promise<{ response(): Response }> };
  };
};

export async function GET(req: Request, { params }: { params: Promise<{ file: string }> }) {
  const key = decodeURIComponent((await params).file);
  // keys are flat "<uuid>.<ext>": refuse anything that looks like a path
  if (!/^[\w.-]+$/.test(key) || key.startsWith(".")) return new Response("Not found", { status: 404 });
  const type = IMAGE_TYPES[extOf(key)];
  if (!type) return new Response("Not found", { status: 404 });

  // ?w=400|600|800|1200 asks for a smaller WebP copy, so phones don't download the photo at its full upload size.
  const w = Number(new URL(req.url).searchParams.get("w"));
  const width = (PHOTO_WIDTHS as readonly number[]).includes(w) ? w : 0;
  if (width) {
    const resized = await resizedCopy(req, key, width);
    if (resized) return resized;
  }

  const obj = await getImage(key);
  if (!obj) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set("Content-Type", type);
  headers.set("Cache-Control", "public, max-age=31536000, immutable");
  headers.set("ETag", obj.httpEtag);
  if (req.headers.get("If-None-Match") === obj.httpEtag) return new Response(null, { status: 304, headers });
  return new Response(obj.body, { headers });
}

/** A resized WebP copy, made once by the Images binding and then kept in Cloudflare's cache.
 *  Returns null if resizing isn't available or fails, and the caller sends the original instead. */
async function resizedCopy(req: Request, key: string, width: number): Promise<Response | null> {
  try {
    const { env, ctx } = getCloudflareContext();
    const images = (env as unknown as { IMAGES?: Images }).IMAGES;
    if (!images) return null;
    const cache = (globalThis.caches as unknown as { default?: Cache } | undefined)?.default;
    const cacheKey = new Request(new URL(req.url).toString(), { method: "GET" });
    const hit = cache ? await cache.match(cacheKey) : undefined;
    if (hit) return hit;

    const obj = await getImage(key);
    if (!obj) return null;
    const out = await images.input(obj.body).transform({ width, fit: "scale-down" }).output({ format: "image/webp", quality: 80 });
    const body = await out.response().arrayBuffer();
    const headers = new Headers({
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      ETag: `"${obj.httpEtag.replace(/^W\//, "").replace(/"/g, "")}-w${width}"`,
    });
    if (cache) ctx.waitUntil(cache.put(cacheKey, new Response(body, { headers })));
    return new Response(body, { headers });
  } catch (e) {
    console.error("resizedCopy", key, width, e);
    return null;
  }
}
