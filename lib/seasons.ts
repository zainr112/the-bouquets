/** Seasonal looks for the flower cart. */
export const SEASONS = {
  newyear: { label: "New Year", badge: "نیا سال مبارک", deco: ["🎆", "✨", "🎉"] },
  eid: { label: "Eid", badge: "عید مبارک", deco: ["🌙", "✨", "🏮"] },
  valentine: { label: "Valentine's Day", badge: "پیار بھرے پھول", deco: ["❤️", "💕", "🌹"] },
  mothers: { label: "Mother's Day", badge: "ماں جی کے لیے", deco: ["💐", "💗", "🌷"] },
  azadi: { label: "Independence Day (14 August)", badge: "جشنِ آزادی مبارک", deco: ["🇵🇰", "✨", "🌙"] },
} as const;
export type Season = keyof typeof SEASONS;
export type ThemeChoice = "auto" | "off" | Season;
export const THEME_CHOICES: { value: ThemeChoice; label: string }[] = [
  { value: "auto", label: "Automatic (changes itself for New Year, Eid, Valentine's, Mother's Day and 14 August)" },
  { value: "off", label: "Off (always the normal cart)" },
  ...(Object.entries(SEASONS) as [Season, (typeof SEASONS)[Season]][]).map(([value, s]) => ({ value, label: `${s.label} now` })),
];

/** The season to show on a date (Lahore time), or null for the normal cart. */
export function seasonOn(d = new Date()): Season | null {
  const parts = (cal: string) => {
    const f = new Intl.DateTimeFormat(`en-u-ca-${cal}`, { month: "numeric", day: "numeric", year: "numeric", timeZone: "Asia/Karachi" });
    const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
    return { y: Number(p.year), m: Number(p.month), day: Number(p.day) };
  };
  try {
    const h = parts("islamic-umalqura");
    if ((h.m === 9 && h.day >= 25) || (h.m === 10 && h.day <= 3)) return "eid"; // Eid ul-Fitr and the days before
    if (h.m === 12 && h.day >= 5 && h.day <= 13) return "eid"; // Eid ul-Adha
  } catch {
    /* no Islamic calendar here: skip Eid */
  }
  const g = parts("gregory");
  if ((g.m === 12 && g.day >= 26) || (g.m === 1 && g.day <= 7)) return "newyear"; // the week either side of New Year
  if (g.m === 2 && g.day >= 7 && g.day <= 14) return "valentine";
  if (g.m === 8 && g.day >= 7 && g.day <= 14) return "azadi";
  if (g.m === 5) {
    const first = new Date(Date.UTC(g.y, 4, 1)).getUTCDay(); // 0 = Sunday
    const secondSunday = 1 + ((7 - first) % 7) + 7;
    if (g.day >= secondSunday - 6 && g.day <= secondSunday) return "mothers";
  }
  return null;
}

export function resolveSeason(choice: string | undefined, d = new Date()): Season | null {
  if (choice === "off") return null;
  if (choice && choice in SEASONS) return choice as Season;
  return seasonOn(d);
}
