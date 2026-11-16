// Everything the home page shows, gathered in one server-side pass. Sections used
// to fetch separately in the browser (about 20 requests per visitor, several of
// them duplicates); here each list is fetched once and shared between sections.
import type { HttpTypes } from "@medusajs/types";
import { listCategories, listCollections, listProducts, PRODUCT_CARD_FIELDS } from "./products";

export interface HeroCard {
  id: string;
  name: string;
  thumbnail: string | null;
}

export interface CategoryTile {
  id: string;
  name: string;
  thumbnail: string;
}

export interface HomeData {
  hero: { image: string | null; cards: HeroCard[] };
  categoryTiles: CategoryTile[];
  newArrivals: HttpTypes.StoreProduct[];
  campaign: { images: string[]; href: string; heading: string } | null;
  trending: { products: HttpTypes.StoreProduct[]; href: string };
  brandStoryImage: string | null;
}

type ProductList = { products: HttpTypes.StoreProduct[]; count: number };
const EMPTY: ProductList = { products: [], count: 0 };

// A section whose data fails to load is left out rather than failing the whole page.
async function safe<T>(label: string, load: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await load();
  } catch (error) {
    console.error(`Home page: failed to load ${label}`, error);
    return fallback;
  }
}

export async function getHomeData(): Promise<HomeData> {
  const [categories, collections] = await Promise.all([
    safe("categories", listCategories, []),
    safe("collections", listCollections, []),
  ]);

  // Collections are matched by keyword so admins can rename "Onam Collections" →
  // "Onam Edit '26" (or add a "Trending" collection) without code changes.
  const findCollection = (keyword: string) =>
    collections.find((c) => c.handle?.toLowerCase().includes(keyword) || c.title.toLowerCase().includes(keyword));
  const onam = findCollection("onam");
  const trendingCollection = findCollection("trending");
  const kurtCategory = categories.find((c) => c.name.toLowerCase().includes("kurt"));
  const campaignFilter = onam ? { collectionId: onam.id } : kurtCategory ? { categoryId: kurtCategory.id } : {};

  const [perCategory, newest, base, campaignList, trendingList] = await Promise.all([
    // One small list per category gives both its product count and its images.
    Promise.all(
      categories.map((c) =>
        safe(`category ${c.name}`, () => listProducts({ categoryId: c.id, limit: 8, fields: "id,thumbnail" }), EMPTY)
      )
    ),
    safe("new arrivals", () => listProducts({ limit: 4, order: "-created_at", fields: PRODUCT_CARD_FIELDS }), EMPTY),
    safe("products", () => listProducts({ limit: 12, fields: `${PRODUCT_CARD_FIELDS},images.url` }), EMPTY),
    safe("campaign", () => listProducts({ ...campaignFilter, limit: 12, fields: "id,thumbnail,images.url" }), EMPTY),
    trendingCollection
      ? safe(
          "trending",
          () => listProducts({ collectionId: trendingCollection.id, limit: 12, fields: PRODUCT_CARD_FIELDS }),
          EMPTY
        )
      : null,
  ]);

  const stats = categories.map((category, i) => ({
    category,
    count: perCategory[i].count,
    // Only products that actually have an image can fill a card.
    images: perCategory[i].products.map((p) => p.thumbnail).filter((t): t is string => !!t),
    firstThumbnail: perCategory[i].products[0]?.thumbnail ?? null,
  }));

  // Hero: the biggest category (a "kurta" one if present) plus a runner-up.
  const stocked = stats.filter((s) => s.count > 0).sort((a, b) => b.count - a.count);
  const top = stocked.find((s) => s.category.name.toLowerCase().includes("kurta")) ?? stocked[0];
  const runnerUp = stocked.find((s) => s.category.id !== top?.category.id);
  const cards: HeroCard[] = [];
  if (top) {
    cards.push({ id: top.category.id, name: top.category.name, thumbnail: top.images[0] ?? null });
    // Prefer a second category so the two cards show different labels.
    if (runnerUp?.images[0]) {
      cards.push({ id: runnerUp.category.id, name: runnerUp.category.name, thumbnail: runnerUp.images[0] });
    } else if (top.images[1]) {
      cards.push({ id: top.category.id, name: "New In", thumbnail: top.images[1] });
    }
  }

  // Campaign banner: prefer each product's secondary photos so it doesn't repeat the hero thumbnails.
  const unique = (urls: (string | null | undefined)[]) =>
    urls.filter((url, i, all): url is string => !!url && all.indexOf(url) === i);
  const campaignUrls = unique(
    campaignList.products.flatMap((p) => [...(p.images ?? []).map((img) => img.url), p.thumbnail])
  );
  const secondary = campaignUrls.filter((url) => !campaignList.products.some((p) => p.thumbnail === url));
  const campaignImages = unique([...secondary, ...campaignUrls]).slice(0, 3);
  const campaignHref = onam
    ? `/shop?collection=${onam.id}`
    : kurtCategory
      ? `/shop?category=${kurtCategory.id}`
      : "/shop";
  // Set collection metadata `banner_heading` in the Medusa admin to override the text.
  const campaignHeading = onam
    ? (onam.metadata as { banner_heading?: string } | null)?.banner_heading || onam.title.trim()
    : "The Onam Edit";

  const storyProduct = base.products[1];

  return {
    hero: { image: top ? (top.images[3] ?? top.images[0] ?? null) : null, cards },
    categoryTiles: stats
      .filter((s) => s.firstThumbnail)
      .map((s) => ({ id: s.category.id, name: s.category.name, thumbnail: s.firstThumbnail as string })),
    newArrivals: newest.products,
    campaign: campaignImages.length ? { images: campaignImages, href: campaignHref, heading: campaignHeading } : null,
    // Curated from a Medusa collection named "Trending"; until one exists, fall back to
    // products beyond the New Arrivals row.
    trending: trendingList
      ? { products: trendingList.products, href: `/shop?collection=${trendingCollection!.id}` }
      : { products: base.products.slice(4, 12), href: "/shop" },
    brandStoryImage: storyProduct?.images?.[1]?.url ?? storyProduct?.thumbnail ?? null,
  };
}
