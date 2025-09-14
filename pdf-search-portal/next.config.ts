import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["pdf-parse"],
  },
  webpack: (config) => {
    // Ensure pdf-parse is treated as external and not attempted to be bundled for edge
    config.externals = config.externals || [];
    return config;
  },
};

export default nextConfig;
