import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/founders", destination: "/business", permanent: true },
      { source: "/roadmap", destination: "/ai-engineer", permanent: true },
    ];
  },
};

export default nextConfig;
