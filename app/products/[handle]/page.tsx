import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { HttpTypes } from "@medusajs/types";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import ProductView from "./ProductView";
import { getCheapestVariant, getProductByHandle, isProductSoldOut, listProducts } from "@/lib/medusa/products";

// Rendered on the server and cached: each product page is built on first visit,
// then refreshed in the background at most once a minute. Stock shown can lag by
// that long; Medusa still rejects an add-to-bag for a variant that has sold out.
export const revalidate = 60;

// Empty list = build no product pages up front, cache each one on first visit.
export async function generateStaticParams() {
  return [];
}

// Shared by generateMetadata and the page so the product is fetched once per render.
const getProduct = cache((handle: string) => getProductByHandle(handle));

async function getRelated(product: HttpTypes.StoreProduct): Promise<HttpTypes.StoreProduct[]> {
  const categoryId = product.categories?.[0]?.id;
  const collectionId = product.collection_id ?? undefined;
  if (!categoryId && !collectionId) return [];
  try {
    const { products } = await listProducts(categoryId ? { categoryId, limit: 5 } : { collectionId, limit: 5 });
    return products.filter((r) => r.id !== product.id).slice(0, 4);
  } catch (error) {
    // Related products are a nice-to-have; never fail the page over them.
    console.error("Failed to load related products", error);
    return [];
  }
}

function summarize(text: string | null | undefined): string | undefined {
  const clean = text?.replace(/\s+/g, " ").trim();
  if (!clean) return undefined;
  return clean.length > 160 ? `${clean.slice(0, 157).trimEnd()}…` : clean;
}

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) return { title: "Product not found – Label We" };

  const title = `${product.title} – Label We`;
  const description = summarize(product.description) ?? summarize(product.subtitle);
  const image = product.thumbnail ?? product.images?.[0]?.url;
  return {
    title,
    description,
    alternates: { canonical: `/products/${product.handle}` },
    openGraph: { title, description, type: "website", images: image ? [{ url: image }] : undefined },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}

// schema.org Product data so search engines can show price and availability.
function productJsonLd(product: HttpTypes.StoreProduct): string {
  const price = getCheapestVariant(product)?.calculated_price;
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description ?? undefined,
    image: product.images?.length ? product.images.map((i) => i.url) : product.thumbnail ? [product.thumbnail] : undefined,
    brand: { "@type": "Brand", name: "Label We" },
    offers:
      price?.calculated_amount != null && price.currency_code
        ? {
            "@type": "Offer",
            price: price.calculated_amount,
            priceCurrency: price.currency_code.toUpperCase(),
            availability: isProductSoldOut(product) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
          }
        : undefined,
  };
  // Escape "<" so product text can never close the script tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default async function ProductPage({ params }: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();
  const related = await getRelated(product);

  return (
    <div className="min-h-screen flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: productJsonLd(product) }} />
      <Navbar />
      {/* Keyed so option/image state resets when navigating between products */}
      <ProductView key={product.id} product={product} related={related} />
      <Footer />
    </div>
  );
}
