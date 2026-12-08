import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // self-contained server for Docker
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
    ],
  },
  // All /backend/* requests are handled by app/backend/[...path]/route.ts
  // (forwards to BACKEND_ORIGIN when reachable, with graceful 200 fallbacks).
};

export default nextConfig;
