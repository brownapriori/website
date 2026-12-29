import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/papers", destination: "/volumes", permanent: true }];
  },
};

export default nextConfig;
