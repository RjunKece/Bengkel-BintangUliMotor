import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["lucide-react"],
  typescript: {
    // TypeScript already passes manually; skip during build to save memory
    ignoreBuildErrors: false,
  },
  experimental: {
    workerThreads: false,
  },
};

export default nextConfig;
