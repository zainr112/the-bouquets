/* Builds the street drawing on the server, so phones get finished markup instead of running the drawing code. */
import { sceneWithPictures, shopArt, type Pic } from "./shopfront-art";
import { gulbergArt } from "./gulberg-art";
import { GULBERG } from "./gulberg-geo";

export type StreetArt = { scene: string; door: string; blade: string; bougain: string; trees: string[] };

let gulbergCache: StreetArt | undefined; // the Gulberg drawing never changes, so it is built once per server

export function streetArt(pics: Pic[], look: "classic" | "gulberg"): StreetArt {
  if (look === "gulberg" && gulbergCache) return gulbergCache;
  if (look === "gulberg") { /* no product photos in the Gulberg windows: drawn pieces only */ const a = gulbergArt([]); return (gulbergCache = { scene: sceneWithPictures(a.scene, GULBERG.box), door: a.door, blade: a.blade, bougain: "", trees: a.trees }); }
  const a = shopArt(pics); return { ...a, scene: sceneWithPictures(a.scene), trees: [] };
}
