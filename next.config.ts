import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old storefront URLs keep working: query strings (e.g. ?q=) are forwarded automatically.
  async redirects() {
    return [
      { source: "/:lang(ru|kk)/search", destination: "/:lang/catalog", permanent: true },
      { source: "/:lang(ru|kk)/c/:slug", destination: "/:lang/catalog?category=:slug", permanent: true },
    ];
  },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
