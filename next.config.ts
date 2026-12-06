import type { NextConfig } from "next";

// Baseline security headers for every response.
//
// The Content-Security-Policy below only carries the directives that cannot break
// the site: no plugins, no <base> hijacking, no framing by other sites, and forms
// that only post back here. Restricting script and network origins (script-src,
// connect-src) is deliberately left out: it needs the full list of script and
// payment origins, tested in report-only mode first, or it will break checkout.
const contentSecurityPolicy = [
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Stops other sites embedding the store in a frame (clickjacking).
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    // Vercel Image Optimization quota exhausted → serve originals directly.
    // Set NEXT_PUBLIC_IMAGE_OPTIMIZATION=true to re-enable /_next/image.
    unoptimized: process.env.NEXT_PUBLIC_IMAGE_OPTIMIZATION !== "true",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "medusa-public-images.s3.eu-west-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "dtcbackend-production-036b.up.railway.app",
      },
      {
        protocol: "https",
        hostname: "dtcbackend-production-4bfb.up.railway.app",
      },
      {
        protocol: "https",
        hostname: "t3.storageapi.dev",
      },
      {
        protocol: "https",
        hostname: "*.r2.dev",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "9000",
      },
    ],
  },
};

export default nextConfig;
