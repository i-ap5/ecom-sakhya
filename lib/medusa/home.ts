// Everything the home page shows, gathered in one server-side pass. Sections used
// to fetch separately in the browser (about 20 requests per visitor, several of
// them duplicates); here each list is fetched once and shared between sections.
import type { HttpTypes } from "@medusajs/types";
import { listCategories, listCollections, listProducts, PRODUCT_CARD_FIELDS, soldOutLast } from "./products";

export interface HeroCard {
  id: string;
  name: string;
  thumbnail: string | null;
  // Set when the card isn't a category (filler while categories hold no products).
  href?: string;
}

export interface CategoryTile {
  id: string;
  name: string;
  thumbnail: string;
}

export interface HomeData {
  hero: {
    image: string | null;
    // Name and link of the collection the big hero photo promotes.
    label: string;
    href: string;
    // The two category cards beside it.
    cards: HeroCard[];
  };
  categoryTiles: CategoryTile[];
  newArrivals: HttpTypes.StoreProduct[];
  campaign: { images: string[]; href: string; heading: string } | null;
  trending: { products: HttpTypes.StoreProduct[]; href: string };
  brandStoryImage: string | null;
}

// The photo shown on the "Kurtis" hero card (white kurta with pink dupatta).
const KURTIS_CARD_PRODUCT_ID = "prod_01M7ES15THJZKXVMGRGA1A2FP6";
// Products kept off the hero: the festive hand-block print kurti doesn't suit the banner.
const HERO_EXCLUDED_TITLE = /hand-block/i;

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
  // The collection the hero and campaign banner promote. Set metadata `featured` to
  // "true" on a collection in the Medusa admin to switch season without a code change.
  const featuredCollection =
    collections.find((c) => String((c.metadata as { featured?: unknown } | null)?.featured) === "true") ??
    findCollection("onam");
  const trendingCollection = findCollection("trending");
  const kurtCategory = categories.find((c) => c.name.toLowerCase().includes("kurt"));
  const campaignFilter = featuredCollection
    ? { collectionId: featuredCollection.id }
    : kurtCategory
      ? { categoryId: kurtCategory.id }
      : {};

  const [perCategory, newest, base, campaignList, trendingList, pinned] = await Promise.all([
    // One small list per category gives both its product count and its images.
    Promise.all(
      categories.map((c) =>
        safe(`category ${c.name}`, () => listProducts({ categoryId: c.id, limit: 8, fields: "id,title,thumbnail" }), EMPTY)
      )
    ),
    safe("new arrivals", () => listProducts({ limit: 8, order: "-created_at", fields: PRODUCT_CARD_FIELDS }), EMPTY),
    safe("products", () => listProducts({ limit: 12, fields: PRODUCT_CARD_FIELDS }), EMPTY),
    safe("campaign", () => listProducts({ ...campaignFilter, limit: 12, fields: "id,title,thumbnail,images.url" }), EMPTY),
    trendingCollection
      ? safe(
          "trending",
          () => listProducts({ collectionId: trendingCollection.id, limit: 12, fields: PRODUCT_CARD_FIELDS }),
          EMPTY
        )
      : null,
    safe("kurtis card photo", () => listProducts({ ids: [KURTIS_CARD_PRODUCT_ID], limit: 1, fields: "id,thumbnail" }), EMPTY),
  ]);

  // Photos of products kept off the hero (see HERO_EXCLUDED_TITLE).
  const excluded = new Set(
    [...perCategory.flatMap((l) => l.products), ...newest.products, ...base.products, ...campaignList.products]
      .filter((p) => p.thumbnail && HERO_EXCLUDED_TITLE.test(p.title ?? ""))
      .map((p) => p.thumbnail as string)
  );
  const heroSafe = (urls: (string | null | undefined)[]) => urls.filter((url) => !url || !excluded.has(url));
  const kurtisCardPhoto = pinned.products[0]?.thumbnail ?? null;

  // A collection with no products in it isn't promoted: its card would be an empty box
  // linking to an empty listing.
  const featured = campaignList.count > 0 ? featuredCollection : undefined;
  // Photos from the general catalogue, used wherever a category or collection has none
  // of its own (e.g. while products haven't been assigned to any in the admin).
  // Thumbnails first, so neighbouring cards show different products, not two shots of one.
  const catalogueProducts = [...base.products, ...newest.products];
  const catalogueImages = [
    ...catalogueProducts.map((p) => p.thumbnail),
    ...catalogueProducts.map((p) => p.images?.[1]?.url),
  ];

  const stats = categories.map((category, i) => ({
    category,
    count: perCategory[i].count,
    // Only products that actually have an image can fill a card.
    images: perCategory[i].products.map((p) => p.thumbnail).filter((t): t is string => !!t),
  }));

  const stocked = stats.filter((s) => s.count > 0).sort((a, b) => b.count - a.count);
  const top = stocked.find((s) => s.category.name.toLowerCase().includes("kurta")) ?? stocked[0];

  // Each section takes a photo no earlier section has shown, so the page never
  // repeats the same picture (falling back to a repeat only when there is no other).
  const used = new Set<string>();
  const pickUnused = (urls: (string | null | undefined)[]): string | null => {
    const candidates = urls.filter((url): url is string => !!url);
    const choice = candidates.find((url) => !used.has(url)) ?? candidates[0] ?? null;
    if (choice) used.add(choice);
    return choice;
  };

  // Hero photo: from the featured collection when there is one, else the biggest category.
  // The Kurtis card's chosen photo is reserved for that card.
  if (kurtisCardPhoto) used.add(kurtisCardPhoto);
  const heroImage = pickUnused(
    heroSafe([
      ...(featured ? campaignList.products.map((p) => p.thumbnail) : []),
      ...(top?.images ?? []),
      ...catalogueImages,
    ]).filter((url) => url !== kurtisCardPhoto)
  );
  // The rest of that collection's photos are kept for the campaign banner, so the
  // category cards and tiles show different pieces where they can.
  if (featured) campaignList.products.forEach((p) => p.thumbnail && used.add(p.thumbnail));
  // Beside it: the biggest category and a runner-up, so the two cards differ.
  const runnerUp = stocked.find((s) => s.category.id !== top?.category.id);
  const cards: HeroCard[] = [top, runnerUp]
    .filter((s): s is NonNullable<typeof s> => !!s)
    .map((s) => ({
      id: s.category.id,
      name: s.category.name,
      thumbnail:
        /kurti/i.test(s.category.name) && kurtisCardPhoto
          ? kurtisCardPhoto
          : pickUnused(heroSafe([...s.images, ...catalogueImages])),
    }));
  // Too few stocked categories: fill the empty slots with general shop cards.
  const fillers = [
    { id: "all", name: "Shop all", href: "/shop" },
    { id: "picks", name: "Our picks", href: "/shop" },
  ];
  while (cards.length < 2) {
    const filler = fillers[cards.length];
    cards.push({ ...filler, thumbnail: pickUnused(heroSafe(catalogueImages)) });
  }

  // Campaign banner: prefer each product's secondary photos so it doesn't repeat the hero thumbnails.
  const unique = (urls: (string | null | undefined)[]) =>
    urls.filter((url, i, all): url is string => !!url && all.indexOf(url) === i);
  const campaignUrls = unique(
    campaignList.products.flatMap((p) => [...(p.images ?? []).map((img) => img.url), p.thumbnail])
  );
  const secondary = campaignUrls.filter((url) => !campaignList.products.some((p) => p.thumbnail === url));
  const campaignPool = unique([...secondary, ...campaignUrls]);
  const campaignFresh = campaignPool.filter((url) => url !== heroImage);
  const campaignImages = (campaignFresh.length >= 2 ? campaignFresh : campaignPool).slice(0, 2);
  campaignImages.forEach((url) => used.add(url));
  const campaignHref = featured
    ? `/shop?collection=${featured.id}`
    : kurtCategory
      ? `/shop?category=${kurtCategory.id}`
      : "/shop";
  // Set collection metadata `banner_heading` in the Medusa admin to override the text.
  const campaignHeading = featured
    ? (featured.metadata as { banner_heading?: string } | null)?.banner_heading || featured.title.trim()
    : "The Onam Edit";

  const categoryTiles = stats
    .map((s) => ({ id: s.category.id, name: s.category.name, thumbnail: pickUnused(s.images) }))
    .filter((tile): tile is CategoryTile => !!tile.thumbnail);
  const brandStoryImage = pickUnused(base.products.flatMap((p) => [p.images?.[1]?.url, p.thumbnail]));

  return {
    hero: {
      image: heroImage,
      label: featured ? campaignHeading : "New arrivals",
      href: featured ? campaignHref : "/shop?sort=newest",
      cards,
    },
    categoryTiles,
    newArrivals: soldOutLast(newest.products),
    campaign: campaignImages.length ? { images: campaignImages, href: campaignHref, heading: campaignHeading } : null,
    // Curated from a Medusa collection named "Trending"; until one exists, fall back to
    // products beyond the New Arrivals row.
    trending: trendingList
      ? { products: soldOutLast(trendingList.products), href: `/shop?collection=${trendingCollection!.id}` }
      : { products: soldOutLast(base.products.slice(4, 12)), href: "/shop" },
    brandStoryImage,
  };
}
