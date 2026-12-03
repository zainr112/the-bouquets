import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

export default {
  ...defineCloudflareConfig({
    incrementalCache: r2IncrementalCache,
  }),
  // `npm run build` runs the OpenNext build, which runs this for the Next.js part.
  // (Without this it would call `npm run build` again and loop.)
  buildCommand: "npm run build:next",
};
