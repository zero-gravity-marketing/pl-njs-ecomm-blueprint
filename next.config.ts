import path from "node:path";
import { fileURLToPath } from "node:url";
import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  // Pin Turbopack's root to this project — without it, a stray package-lock.json
  // anywhere up the tree can cause Next to pick the wrong workspace root.
  turbopack: {
    root: __dirname,
  },
  images: {
    // Allow Next/Image to optimize Payload-served local media.
    // For remote storage (S3, R2, etc.), add entries to remotePatterns.
    localPatterns: [{ pathname: "/api/media/**", search: "" }],
    remotePatterns: [],
  },
};

export default withPayload(nextConfig);
