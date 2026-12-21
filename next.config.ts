import type { NextConfig } from 'next';
import { contentSecurityPolicy } from './src/lib/contentSecurityPolicy';

const nextConfig: NextConfig = {
  // Suppress the default `X-Powered-By: Next.js` header.
  poweredByHeader: false,
  // Standalone output is only for the Docker image (the Dockerfile sets
  // DOCKER_BUILD=1). It breaks `next start`/`next dev` locally, so gate it.
  output: process.env.DOCKER_BUILD ? 'standalone' : undefined,
  async redirects() {
    return [
      // "Bored" became "Surprise me" - keep old links working.
      { source: '/bored', destination: '/surprise', permanent: true },
      { source: '/developers', destination: '/mcp', permanent: true },
    ];
  },
  async headers() {
    // Baseline security headers (druthers-infra THREAT-MODEL.md, H4).
    // Google Sign-In is unaffected: GIS embeds *Google's* iframe in our page;
    // X-Frame-Options only controls who may frame *us*.
    return [
      {
        source: '/:path*',
        headers: [
          {
            // Browsers ignore HSTS over plain http, so this is safe locally.
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy(),
          },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
        ],
      },
    ];
  },
};

export default nextConfig;
