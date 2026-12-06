import type { Metadata } from "next";
import type { HttpTypes } from "@medusajs/types";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ShopView from "./ShopView";
import { SORTS, type Sort } from "./sorts";
import { getCategories, getCollections, getListingProducts, searchListingProducts } from "@/lib/medusa/catalog";
import { getCheapestVariant, isOnSale, isProductSoldOut, soldOutLast } from "@/lib/medusa/products";

type SearchParams = Awaited<PageProps<"/shop">["searchParams"]>;

function one(value: string | string[] | undefined): string | null {
  const v = Array.isArray(value) ? value[0] : value;
  return v ? v : null;
}

function priceOf(product: HttpTypes.StoreProduct): number {
  return getCheapestVariant(product)?.calculated_price?.calculated_amount ?? Number.POSITIVE_INFINITY;
}

// Filters live in the URL so navbar links, back/forward and shared links all work.
async function resolveFilters(sp: SearchParams) {
  const [categories, collections] = await Promise.all([getCategories(), getCollections()]);
  const categoryId = one(sp.category);
  const collectionId = one(sp.collection);
  const sortParam = one(sp.sort);
  const sort: Sort = SORTS.some((s) => s.value === sortParam) ? (sortParam as Sort) : "featured";
  const category = categories.find((c) => c.id === categoryId);
  const collection = collections.find((c) => c.id === collectionId);
  const q = (one(sp.q) ?? "").trim().slice(0, 100);
  return {
    categories,
    collections,
    categoryId,
    collectionId,
    // An id that isn't in the catalogue (stale or mistyped link) can't match anything.
    unknownFilter: (!!categoryId && !category) || (!!collectionId && !collection),
    sort,
    q,
    inStockOnly: one(sp.instock) === "1",
    saleOnly: one(sp.sale) === "1",
    title: q ? `“${q}”` : collection?.title.trim() ?? category?.name ?? "Shop all",
  };
}

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  const f = await resolveFilters(await searchParams);
  const name = f.q ? `Search results for ${f.title}` : f.title;
  // Sort and stock/sale toggles show the same listing, so they share one canonical URL.
  const canonical = f.unknownFilter
    ? "/shop"
    : f.collectionId
      ? `/shop?collection=${f.collectionId}`
      : f.categoryId
        ? `/shop?category=${f.categoryId}`
        : "/shop";
  return {
    title: `${name} – Label We`,
    description:
      f.title === "Shop all" || f.q
        ? "Shop the full Label We collection."
        : `Shop ${f.title} at Label We.`,
    alternates: { canonical },
    // Search-result pages are endless variations of the same listing; keep them out of search engines.
    robots: f.q ? { index: false, follow: true } : undefined,
  };
}

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const f = await resolveFilters(await searchParams);
  const newestFirst = f.sort === "newest";

  const products = f.unknownFilter
    ? []
    : f.q
      ? await searchListingProducts(f.q, f.categoryId, f.collectionId, newestFirst)
      : await getListingProducts(f.categoryId, f.collectionId, newestFirst);

  let visible = products;
  if (f.inStockOnly) visible = visible.filter((p) => !isProductSoldOut(p));
  if (f.saleOnly) visible = visible.filter(isOnSale);
  if (f.sort === "price-asc") visible = [...visible].sort((a, b) => priceOf(a) - priceOf(b));
  if (f.sort === "price-desc") visible = [...visible].sort((a, b) => priceOf(b) - priceOf(a));
  visible = soldOutLast(visible);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <ShopView
        products={visible}
        categories={f.categories}
        collections={f.collections}
        title={f.title}
        searchQuery={f.q}
        hasSaleItems={products.some(isOnSale)}
        filters={{
          category: f.categoryId,
          collection: f.collectionId,
          sort: f.sort === "featured" ? null : f.sort,
          instock: f.inStockOnly ? "1" : null,
          sale: f.saleOnly ? "1" : null,
        }}
      />
      <Footer />
    </div>
  );
}
