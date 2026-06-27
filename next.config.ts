import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['@react-pdf/renderer'],
  outputFileTracingRoot: path.resolve(__dirname),
};

export default nextConfig;
