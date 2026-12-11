/** Who a banner is for. A banner that names Instagram in its title, subtitle or code (for example an "Insta bestie" code)
 *  is an Instagram offer, so only visitors who came from Instagram see it. Everyone else sees the other banners.
 *  Browser only: call it from an effect, never while rendering on the server. */
type Named = { title: string; subtitle: string; code: string };

const KEY = "tb-from-instagram";

export const instagramOnly = (b: Named) => /insta/i.test(`${b.title} ${b.subtitle} ${b.code}`);

/** True when this visit started on Instagram: a link tagged utm_source=instagram (or ig), a referrer on instagram.com,
 *  or Instagram's own in-app browser. Remembered for the rest of the visit, so the offer follows them from page to page. */
export function cameFromInstagram(): boolean {
  try {
    if (sessionStorage.getItem(KEY) === "1") return true;
    const q = new URLSearchParams(window.location.search);
    const src = (q.get("utm_source") || q.get("ref") || "").toLowerCase();
    let ref = "";
    try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch {}
    const ig = src.includes("instagram") || src === "ig" || /(^|\.)instagram\.com$/i.test(ref) || /Instagram/.test(navigator.userAgent);
    if (ig) sessionStorage.setItem(KEY, "1");
    return ig;
  } catch {
    return false;
  }
}

/** The banners this visitor should see. */
export const forVisitor = <T extends Named>(banners: T[], fromInstagram: boolean) =>
  fromInstagram ? banners : banners.filter((b) => !instagramOnly(b));
