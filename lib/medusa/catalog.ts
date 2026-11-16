// Server-only cached catalogue reads. Import from server components only: these
// share one cached copy across all visitors, so the Medusa backend is hit at most
// once per minute per listing instead of once per page view.
import { unstable_cache } from "next/cache";
import type { HttpTypes } from "@medusajs/types";
import { listCategories, listCollections, listProducts, PRODUCT_CARD_FIELDS } from "./products";

const REVALIDATE_SECONDS = 60;
export const SHOP_PAGE_LIMIT = 100;

export const getCategories = unstable_cache(() => listCategories(), ["catalog-categories"], {
  revalidate: REVALIDATE_SECONDS,
  tags: ["categories"],
});

export const getCollections = unstable_cache(() => listCollections(), ["catalog-collections"], {
  revalidate: REVALIDATE_SECONDS,
  tags: ["collections"],
});

// Arguments are plain values (not an object) so they form a stable cache key.
// Only call with ids that are known to exist, or the cache can be filled with junk keys.
export const getListingProducts = unstable_cache(
  async (
    categoryId: string | null,
    collectionId: string | null,
    newestFirst: boolean
  ): Promise<HttpTypes.StoreProduct[]> => {
    const { products } = await listProducts({
      limit: SHOP_PAGE_LIMIT,
      fields: PRODUCT_CARD_FIELDS,
      categoryId: categoryId ?? undefined,
      collectionId: collectionId ?? undefined,
      order: newestFirst ? "-created_at" : undefined,
    });
    return products;
  },
  ["catalog-listing-products"],
  { revalidate: REVALIDATE_SECONDS, tags: ["products"] }
);

// Free-text search is not cached: every query would be its own cache entry.
export async function searchListingProducts(
  q: string,
  categoryId: string | null,
  collectionId: string | null,
  newestFirst: boolean
): Promise<HttpTypes.StoreProduct[]> {
  const { products } = await listProducts({
    limit: SHOP_PAGE_LIMIT,
    fields: PRODUCT_CARD_FIELDS,
    q,
    categoryId: categoryId ?? undefined,
    collectionId: collectionId ?? undefined,
    order: newestFirst ? "-created_at" : undefined,
  });
  return products;
}
