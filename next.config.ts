import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Self-contained server in .next/standalone, which the Docker image runs.
  output: "standalone",
  // The assignment's product data page ("admin.php") is reachable at /admin.
  async redirects() {
    return [{ source: "/admin", destination: "/produk", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
