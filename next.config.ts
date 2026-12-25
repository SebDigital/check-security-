import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Notre propre outil ne doit pas annoncer sa technologie.
  poweredByHeader: false,
};

export default nextConfig;
