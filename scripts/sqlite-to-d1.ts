/**
 * One-off: copy the data from the old local SQLite database (prisma/bouquets.db)
 * into an SQL file that can be loaded into Cloudflare D1.
 *
 *   npx tsx scripts/sqlite-to-d1.ts [path/to/bouquets.db] [out.sql]
 *   npx wrangler d1 execute the-bouquets --remote --file data-export.sql
 *
 * Load it into a freshly migrated, *unseeded* database: rows keep their
 * original ids, so seeding first would clash on product/occasion slugs.
 *
 * Why not just `sqlite3 .dump`? The old Prisma SQLite engine stored dates as
 * integer milliseconds; the D1 adapter reads and writes ISO strings. This
 * script converts every DATETIME column on the way.
 */
import { DatabaseSync } from "node:sqlite";
import { writeFileSync } from "node:fs";

const [src = "prisma/bouquets.db", out = "data-export.sql"] = process.argv.slice(2);
const db = new DatabaseSync(src, { readOnly: true });

// parents before children so foreign keys line up
const TABLES = [
  "Occasion", "Product", "_OccasionToProduct", "Order", "OrderItem",
  "BakeryAccount", "Invoice", "InvoiceItem", "Payment", "StockReturn",
  "Expense", "Setting", "Review",
];

const iso = (ms: number) => new Date(ms).toISOString().replace("Z", "+00:00");
const lit = (v: unknown, isDate: boolean): string => {
  if (v === null || v === undefined) return "NULL";
  if (isDate && (typeof v === "number" || typeof v === "bigint")) return `'${iso(Number(v))}'`;
  if (typeof v === "number" || typeof v === "bigint") return String(v);
  if (v instanceof Uint8Array) return `X'${Buffer.from(v).toString("hex")}'`;
  return `'${String(v).replace(/'/g, "''")}'`;
};

const existing = new Set(
  (db.prepare(`SELECT name FROM sqlite_master WHERE type = 'table'`).all() as { name: string }[]).map((r) => r.name),
);

const lines = ["-- Data exported from " + src, "PRAGMA defer_foreign_keys = true;"];
let total = 0;
for (const table of TABLES) {
  if (!existing.has(table)) continue;
  const cols = db.prepare(`PRAGMA table_info("${table}")`).all() as { name: string; type: string }[];
  const dateCols = new Set(cols.filter((c) => /date|time/i.test(c.type)).map((c) => c.name));
  const names = cols.map((c) => `"${c.name}"`).join(", ");
  const rows = db.prepare(`SELECT * FROM "${table}"`).all() as Record<string, unknown>[];
  for (const r of rows) {
    lines.push(`INSERT INTO "${table}" (${names}) VALUES (${cols.map((c) => lit(r[c.name], dateCols.has(c.name))).join(", ")});`);
  }
  console.log(`${table}: ${rows.length}`);
  total += rows.length;
}

writeFileSync(out, lines.join("\n") + "\n");
console.log(`Wrote ${total} rows to ${out}`);
