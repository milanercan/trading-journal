import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Creates .next/standalone: a small server with only the files it needs, for Docker.
  output: "standalone",
};

export default nextConfig;
