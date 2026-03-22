import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  basePath: "/spray-share",
  trailingSlash: true,
};

export default nextConfig;