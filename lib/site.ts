// Public address of the storefront, used for canonical links, the sitemap and
// robots.txt. Set NEXT_PUBLIC_SITE_URL (e.g. https://www.example.com) once the
// production domain is known; until then it falls back to Vercel's production URL.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");
