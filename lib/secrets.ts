import { getCloudflareContext } from "@opennextjs/cloudflare";

/** A Worker secret / var: from process.env when present, else from the Cloudflare env (local `next dev`). */
export function secret(name: "ADMIN_PASSWORD" | "SESSION_SECRET"): string | undefined {
  const fromProcess = process.env[name];
  if (fromProcess) return fromProcess;
  try {
    const v = (getCloudflareContext().env as unknown as Record<string, unknown>)[name];
    return typeof v === "string" ? v : undefined;
  } catch {
    return undefined;
  }
}
