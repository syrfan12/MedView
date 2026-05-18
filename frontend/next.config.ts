import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["vtk.js"],
  webpack: (config) => {
    config.module.rules.push({
      test: /\.(glsl|vs|fs)$/i,
      type: "asset/source",
    });

    return config;
  },
};

export default nextConfig;
