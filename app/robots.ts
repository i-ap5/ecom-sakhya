import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private or per-shopper pages: nothing here is useful in search results.
      disallow: ["/account", "/checkout", "/order", "/api"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
