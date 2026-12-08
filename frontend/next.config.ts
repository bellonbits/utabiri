import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // self-contained server for Docker
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
    ],
  },
  // Inside Docker Compose (BACKEND_ORIGIN=http://api:8000), rewrite /backend/* directly.
  // On Vercel and local dev, app/backend/[...path]/route.ts handles proxying + graceful fallbacks.
  async rewrites() {
    if (!process.env.BACKEND_ORIGIN) return [];
    return [{ source: "/backend/:path*", destination: `${process.env.BACKEND_ORIGIN}/:path*` }];
  },
};

export default nextConfig;
