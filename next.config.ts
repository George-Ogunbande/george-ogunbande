import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The buyer area used to live at /learn. Old emails, bookmarks and saved notification links keep working.
  async redirects() {
    return [
      { source: "/admin/bookings", destination: "/admin/consulting/requests", permanent: true },
      { source: "/admin/settings/learning", destination: "/admin/settings/platform", permanent: true },
      { source: "/admin/settings/appearance", destination: "/admin/settings/platform", permanent: true },
      { source: "/welcome", destination: "/", permanent: true },
      { source: "/leak-audit", destination: "/breakthrough", permanent: false },
      { source: "/certificate", destination: "/", permanent: false },
      { source: "/learn", destination: "/library", permanent: true },
      { source: "/learn/:path*", destination: "/library/:path*", permanent: true },
    ];
  },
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
