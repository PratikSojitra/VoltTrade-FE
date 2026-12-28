import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The browser only talks to this app; /api goes on to the backend on the same PC.
  rewrites: async () => [
    { source: "/api/:path*", destination: "http://127.0.0.1:4000/api/:path*" },
  ],
  // An AI may think for minutes. The default would cut the request off after 30 seconds.
  experimental: { proxyTimeout: 260_000 },
};

export default nextConfig;
