import type { NextConfig } from 'next';
import { fileURLToPath } from 'node:url';

const api = process.env.API_URL ?? 'http://localhost:4000';

export default {
  output: 'standalone',
  poweredByHeader: false,
  outputFileTracingRoot: fileURLToPath(new URL('../..', import.meta.url)),
  rewrites: async () => [
    { source: '/api/:path*', destination: `${api}/v1/:path*` },
    { source: '/uploads/:path*', destination: `${api}/uploads/:path*` },
  ],
  // Eski saytning maxsus manzillari, har tilda va har ko'rinishda (/v2, /v3)
  redirects: async () => ['', '/v2', '/v3'].flatMap((v) => ['', '/ru', '/en', '/cn'].flatMap((l) => [
    { source: `${v}${l}/news`, destination: `${v}${l}/yangiliklar`, permanent: true },
    { source: `${v}${l}/contact`, destination: `${v}${l}/aloqa`, permanent: true },
    { source: `${v}${l}/site/reception`, destination: `${v}${l}/murojaat`, permanent: true },
  ])),
  headers: async () => [{
    source: '/:path*',
    headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
      { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
    ],
  }],
} satisfies NextConfig;
