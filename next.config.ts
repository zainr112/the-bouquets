import type { NextConfig } from "next";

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
