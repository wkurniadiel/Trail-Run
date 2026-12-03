import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["remarkable-launched-actively-oval.trycloudflare.com"],
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    typedEnv: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
