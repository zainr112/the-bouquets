/* The Gulberg street's measurements, apart from its drawing (gulberg-art.ts), so the page can lay the street out
   without downloading the code that draws it. */
import type { Box } from "./shopfront-art";

/** Where things are, in scene units, for the page's layout code. */
export const GULBERG = {
  box: { x: -400, y: -500, w: 2400, h: 1600 } as Box,
  bottom: 1040,
  door: { x: 735, y: 600, w: 130, h: 200 },
  blade: { x: 1186, y: 420, w: 92, h: 112 },
  origin: { x: 800, y: 700 },
  /** tree trunks, in street units; each crown (260 by 220 street units) is centred 270 units above its trunk's foot */
  trees: [160, 1330],
  /** the flag's pole top, in street units */
  flag: [1173.1, 186] as [number, number],
  /** scene units of height the view shows on wide screens (the classic street shows 900) */
  height: 1050,
};

/** Street units to scene units (see the note at the top). */
export const toScene = (x: number, y: number) => ({ x: 1.5625 * x - 449.375, y: 1.5625 * y - 281.719 });
