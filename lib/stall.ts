import { db } from "./db";

export type Special = { name: string; price: number };
export type StallConfig = {
  show: boolean;
  title: string;
  sign: string;
  tagline: string;
  headline: string;
  headlineAccent: string;
  specialsTitle: string;
  specials: Special[]; // empty = use the shelf products
  shelf: string[]; // product ids in order; empty = latest trending products
  bellText: string; // the button on each flower
  theme: string; // auto | off | eid | valentine | mothers | azadi
};

export const DEFAULT_STALL: StallConfig = {
  show: true,
  title: "پھول والی ریڑھی سے",
  sign: "پھولوں کی ریڑھی",
  tagline: "The Bouquets · لاہور",
  headline: "لے جائیں گے، لے جائیں گے",
  headlineAccent: "دل والے ہمارا بُوکے لے جائیں گے",
  specialsTitle: "آج کے پھول",
  specials: [],
  shelf: [],
  bellText: "خریدیں گے؟",
  theme: "auto",
};

export async function getStall(): Promise<StallConfig> {
  const row = await db.setting.findUnique({ where: { key: "stall" } });
  if (!row) return DEFAULT_STALL;
  try {
    return { ...DEFAULT_STALL, ...(JSON.parse(row.value) as Partial<StallConfig>) };
  } catch {
    return DEFAULT_STALL;
  }
}
