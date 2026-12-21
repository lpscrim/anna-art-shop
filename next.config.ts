import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Fonts in /public/font are served with max-age=0 by default, so every page load
        // checked with the server before using the cached copy. 30 days, then refresh in the background.
        source: '/font/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }],
      },
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '4mb',
    },
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    // 85 for artwork thumbnails (Card); 75 is Next's default for everything else.
    qualities: [75, 85],
    // Uploaded images get a unique name and are never overwritten, so resized copies can be
    // cached for 31 days. That keeps Vercel image transformations (and their cost) to a minimum.
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
    ],
  },
};

export default nextConfig;
