/* Writes the street scene's unchanging drawing as picture files in public/street/, named by content.
   Runs before every build (see package.json); the page falls back to drawing them inline if one is missing. */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { shopArt, splitStreet, streetFile, STREET_BOX, type Box } from "../components/store/shopfront-art";
import { gulbergArt, GULBERG } from "../components/store/gulberg-art";

const dir = join(process.cwd(), "public", "street");
mkdirSync(dir, { recursive: true });
const keep = new Set<string>();
// both streets (the owner picks one in the portal), so switching never needs a rebuild
const streets: [string, Box][] = [[shopArt([]).scene, STREET_BOX], [gulbergArt([]).scene, GULBERG.box]];
for (const [scene, box] of streets) {
  const { defs, parts } = splitStreet(scene, box);
  for (const p of parts) {
    if (!("file" in p)) continue;
    const name = p.file.split("/").pop()!;
    keep.add(name);
    writeFileSync(join(dir, name), streetFile(defs, p.svg, box));
  }
}
for (const f of readdirSync(dir)) if (!keep.has(f)) rmSync(join(dir, f));
console.log(`street: ${keep.size} pictures`, [...keep].join(", "));
