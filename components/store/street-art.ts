/* Builds the street drawing on the server, so phones get finished markup instead of running the drawing code. */
import { sceneWithPictures, shopArt, type Pic } from "./shopfront-art";
import { gulbergArt } from "./gulberg-art";
import { GULBERG } from "./gulberg-geo";

export type StreetArt = { scene: string; door: string; blade: string; bougain: string; trees: string[] };

export function streetArt(pics: Pic[], look: "classic" | "gulberg"): StreetArt {
  if (look === "gulberg") { const a = gulbergArt(pics); return { scene: sceneWithPictures(a.scene, GULBERG.box), door: a.door, blade: a.blade, bougain: "", trees: a.trees }; }
  const a = shopArt(pics); return { ...a, scene: sceneWithPictures(a.scene), trees: [] };
}
