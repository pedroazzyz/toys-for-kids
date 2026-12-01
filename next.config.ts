import type { NextConfig } from "next";

// Static export: the whole site is plain HTML/CSS/JS in `out/`.
// No server, database or API routes are needed.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
};

export default nextConfig;
