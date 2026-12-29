import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/papers", destination: "/volumes", permanent: true },
      { source: "/papers/:slug/pdf", destination: "/papers/:slug.pdf", permanent: true },
    ];
  },
  // Google Scholar only links a PDF that sits in the same directory as its article page.
  async rewrites() {
    return [{ source: "/papers/:slug([^/]+)\\.pdf", destination: "/papers/:slug/pdf" }];
  },
};

export default nextConfig;
