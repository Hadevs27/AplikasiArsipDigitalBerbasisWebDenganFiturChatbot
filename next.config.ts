import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/uploads/dokumen/:path*",
        destination: "/api/uploads/dokumen/:path*",
      },
    ];
  },
};

export default nextConfig;
