import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // self-contained server for Docker
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
    ],
  },
  // When BACKEND_ORIGIN is set (e.g. http://api:8000 in Docker), use it;
  // otherwise proxy /backend/* to the live Utabiri FastAPI VPS so Vercel and local dev work out of the box.
  async rewrites() {
    const backend = process.env.BACKEND_ORIGIN || "http://143.198.30.249:3100/backend";
    return [{ source: "/backend/:path*", destination: `${backend}/:path*` }];
  },
};

export default nextConfig;
