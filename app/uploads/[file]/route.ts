import { getImage, extOf, IMAGE_TYPES } from "@/lib/uploads";

export async function GET(req: Request, { params }: { params: Promise<{ file: string }> }) {
  const key = decodeURIComponent((await params).file);
  // keys are flat "<uuid>.<ext>": refuse anything that looks like a path
  if (!/^[\w.-]+$/.test(key) || key.startsWith(".")) return new Response("Not found", { status: 404 });
  const type = IMAGE_TYPES[extOf(key)];
  if (!type) return new Response("Not found", { status: 404 });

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
