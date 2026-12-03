import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// The studio portal lives on its own subdomain.
const SHOP_HOST = "thebouquets.store";
const ADMIN_HOST = `admin.${SHOP_HOST}`;

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // admin.thebouquets.store → straight into the portal
      { source: "/", has: [{ type: "host", value: ADMIN_HOST }], destination: "/admin", permanent: false },
      // thebouquets.store/admin… → the same page on the admin subdomain, so the
      // login cookie (which belongs to one host) is always on the same address
      ...[SHOP_HOST, `www.${SHOP_HOST}`].flatMap((host) => [
        { source: "/admin", has: [{ type: "host" as const, value: host }], destination: `https://${ADMIN_HOST}/admin`, permanent: false },
        { source: "/admin/:path*", has: [{ type: "host" as const, value: host }], destination: `https://${ADMIN_HOST}/admin/:path*`, permanent: false },
      ]),
    ];
  },
  experimental: {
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
