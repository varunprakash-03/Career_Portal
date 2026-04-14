import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Content-Security-Policy
// Next.js App Router requires 'unsafe-inline' for its inline hydration scripts.
// For a stricter CSP with nonces, see: https://nextjs.org/docs/app/guides/content-security-policy
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'" + (isDev ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "style-src-elem 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' https://fonts.gstatic.com",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  // Prevent clickjacking
  { key: "X-Frame-Options", value: "DENY" },
  // Prevent MIME sniffing
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Referrer leak control
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Restrict browser features
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  // HSTS — 2 years, include subdomains, preload-ready (only meaningful over HTTPS)
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // DNS prefetch
  { key: "X-DNS-Prefetch-Control", value: "on" },
  // CSP
  { key: "Content-Security-Policy", value: CSP },
];

const nextConfig: NextConfig = {
  // Apply security headers to all routes
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },

  // Whitelist external image domains (add your CDN/S3 domain here)
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
    // Limit image sizes to prevent abuse
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
  },

  // Strip server info from responses
  poweredByHeader: false,

  // Strict mode catches common React mistakes early
  reactStrictMode: true,

  // Compiler options
  compiler: {
    // Remove console.log in production
    removeConsole: isDev ? false : { exclude: ["error", "warn"] },
  },
};

export default nextConfig;
