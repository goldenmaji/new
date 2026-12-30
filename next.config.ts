import type { NextConfig } from 'next';
const config: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  images: { formats: ['image/webp'], remotePatterns: [{ protocol: 'https', hostname: 'obscyprtnbvlzmafedjt.supabase.co', pathname: '/storage/v1/object/public/**' }] },
  experimental: { staleTimes: { dynamic: 30, static: 180 }, serverActions: { bodySizeLimit: '6mb' } },
  async redirects() {
    return [
      { source: '/our-team', destination: '/about-us', permanent: true },
      { source: '/assisted-family-living-services', destination: '/assisted-living-services', permanent: true },
      { source: '/areas-we-serve', destination: '/locations', permanent: true },
      { source: '/home', destination: '/', permanent: true },
    ];
  },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
    ] }];
  },
};
export default config;
