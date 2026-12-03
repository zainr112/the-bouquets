import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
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
