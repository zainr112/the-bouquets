import "server-only";
import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Prisma on Cloudflare D1.
 *
 * Workers must not share I/O objects between requests, so we make one
 * PrismaClient per request (keyed on the request's ExecutionContext) instead
 * of one per process. `db` is a thin proxy so the rest of the app can keep
 * writing `db.product.findMany(...)` exactly as before.
 */
const clients = new WeakMap<object, PrismaClient>();

export function getDb(): PrismaClient {
  const { env, ctx } = getCloudflareContext();
  if (!env.DB) throw new Error("D1 binding `DB` is missing. Check wrangler.jsonc.");
  const key = (ctx as object | undefined) ?? env;
  let client = clients.get(key);
  if (!client) {
    client = new PrismaClient({ adapter: new PrismaD1(env.DB) });
    clients.set(key, client);
  }
  return client;
}

export const db = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getDb();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
