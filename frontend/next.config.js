/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';
const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || '';
const wsSocketUrl = socketUrl
  ? socketUrl.replace(/^http:\/\//, 'ws://').replace(/^https:\/\//, 'wss://')
  : '';
const connectSources = [
  "'self'",
  'http://localhost:5000',
  'ws://localhost:5000',
  'wss://localhost:5000',
  apiUrl,
  socketUrl,
  wsSocketUrl,
]
  .filter(Boolean)
  .join(' ');

// Strict CSP for Production
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data: https://res.cloudinary.com https://lh3.googleusercontent.com https://avatars.githubusercontent.com https://encrypted-tbn0.gstatic.com;
  media-src 'self';
  connect-src ${connectSources};
  font-src 'self' data:;
  frame-src 'self' https://accounts.google.com/;
`;

const securityHeaders = [
  isProd && {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block'
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin'
  },
  isProd && {
    key: 'Content-Security-Policy',
    value: ContentSecurityPolicy.replace(/\s{2,}/g, ' ').trim()
  }
].filter(Boolean);

const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'encrypted-tbn0.gstatic.com',
      },
    ],
  },
};

module.exports = nextConfig;
