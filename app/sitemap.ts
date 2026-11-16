import type { MetadataRoute } from "next";
import { sdk } from "@/lib/medusa/client";
import { getCategories, getCollections } from "@/lib/medusa/catalog";
import { SITE_URL } from "@/lib/site";

// Cached and rebuilt in the background, like the catalogue pages.
export const revalidate = 60;

const PAGE_SIZE = 200;
const MAX_PRODUCTS = 5000;

async function allProducts(): Promise<{ handle: string; updated_at?: string | null }[]> {
  const all: { handle: string; updated_at?: string | null }[] = [];
  for (let offset = 0; offset < MAX_PRODUCTS; offset += PAGE_SIZE) {
    const { products, count } = await sdk.store.product.list({
      fields: "handle,updated_at",
      limit: PAGE_SIZE,
      offset,
    });
    all.push(...products);
    if (products.length === 0 || all.length >= count) break;
  }
  return all;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/shop`, changeFrequency: "daily", priority: 0.9 },
  ];

  // If the backend is unreachable, still serve the static pages rather than failing.
  try {
    const [categories, collections, products] = await Promise.all([getCategories(), getCollections(), allProducts()]);
    for (const c of categories) {
      entries.push({ url: `${SITE_URL}/shop?category=${c.id}`, changeFrequency: "daily", priority: 0.7 });
    }
    for (const c of collections) {
      entries.push({ url: `${SITE_URL}/shop?collection=${c.id}`, changeFrequency: "daily", priority: 0.7 });
    }
    for (const p of products) {
      entries.push({
        url: `${SITE_URL}/products/${p.handle}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : undefined,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch (error) {
    console.error("Sitemap: failed to load catalogue", error);
  }

  return entries;
}
