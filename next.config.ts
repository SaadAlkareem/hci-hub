import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Exclude client-only packages from server-side bundling
  serverExternalPackages: ['html2canvas', 'jspdf'],

  webpack: (config, { isServer }) => {
    // Additional webpack config for non-Turbopack builds
    if (isServer) {
      config.externals = config.externals || []
      config.externals.push({
        'html2canvas': 'html2canvas',
        'jspdf': 'jspdf',
      })
    }
    return config
  },
};

export default nextConfig;
