import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Avoid the dev overlay indicator colliding with our icon rail, which
  // also sits in the bottom-left corner.
  devIndicators: {
    position: 'top-right',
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
