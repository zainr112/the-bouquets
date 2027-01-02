/* Writes the street scene's unchanging drawing as picture files in public/street/, named by content.
   Runs before every build (see package.json); the page falls back to drawing them inline if one is missing. */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { shopArt, splitStreet, streetFile } from "../components/store/shopfront-art";

const dir = join(process.cwd(), "public", "street");
mkdirSync(dir, { recursive: true });
const { defs, parts } = splitStreet(shopArt([]).scene);
const keep = new Set<string>();
for (const p of parts) {
  if (!("file" in p)) continue;
  const name = p.file.split("/").pop()!;
  keep.add(name);
  writeFileSync(join(dir, name), streetFile(defs, p.svg));
}
for (const f of readdirSync(dir)) if (!keep.has(f)) rmSync(join(dir, f));
console.log(`street: ${keep.size} pictures`, [...keep].join(", "));
