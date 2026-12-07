import type { NextConfig } from 'next';

// The browser talks to the API through the website's own address, so no CORS is needed.
// In production nginx can route /api/public/web/ straight to the API instead.
const API_URL = process.env.API_URL?.replace(/\/$/, '');

const config: NextConfig = {
  images: { formats: ['image/avif', 'image/webp'] },
  poweredByHeader: false,
  async rewrites() {
    return API_URL ? [{ source: '/api/public/web/:path*', destination: `${API_URL}/api/public/web/:path*` }] : [];
  },
};

export default config;
