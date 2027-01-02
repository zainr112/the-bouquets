import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// The studio portal lives on its own subdomain.
const SHOP_HOST = "thebouquets.store";
const ADMIN_HOST = `admin.${SHOP_HOST}`;

const nextConfig: NextConfig = {
  // Next streams page metadata (title, canonical, description) into <body> for
  // Googlebot. Google only honours a canonical tag in <head>, so send the full
  // head to Googlebot as well as to the default list of HTML-only bots.
  htmlLimitedBots:
    /Googlebot|Google-InspectionTool|[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight/i,
  async redirects() {
    return [
      // admin.thebouquets.store → straight into the portal
      { source: "/", has: [{ type: "host", value: ADMIN_HOST }], destination: "/admin", permanent: false },
      // thebouquets.store/admin… → the same page on the admin subdomain, so the
      // login cookie (which belongs to one host) is always on the same address
      { source: "/admin", has: [{ type: "host", value: SHOP_HOST }], destination: `https://${ADMIN_HOST}/admin`, permanent: false },
      { source: "/admin/:path*", has: [{ type: "host", value: SHOP_HOST }], destination: `https://${ADMIN_HOST}/admin/:path*`, permanent: false },
      // www.thebouquets.store/… → thebouquets.store/… (one address for the shop)
      { source: "/:path*", has: [{ type: "host", value: `www.${SHOP_HOST}` }], destination: `https://${SHOP_HOST}/:path*`, permanent: true },
    ];
  },
  experimental: {
    // Pages opened in the last 30 seconds come back instantly from the browser's memory, so moving around the
    // portal (or back to the shop) doesn't wait for the server each time. Saving anything refreshes them.
    staleTimes: { dynamic: 30 },
    serverActions: {
      bodySizeLimit: "8mb",
      // lets forms work when the site is shared through a Cloudflare quick tunnel
      allowedOrigins: ["*.trycloudflare.com"],
    },
  },
};

export default nextConfig;

// Makes the wrangler.jsonc bindings (D1, R2, …) available to `next dev`,
// backed by local copies stored in .wrangler/state.
initOpenNextCloudflareForDev();
