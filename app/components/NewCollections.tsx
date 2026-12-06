"use client";
import type { HttpTypes } from "@medusajs/types";
import { useCart } from "../context/CartContext";
import ProductCard from "./ProductCard";
import SectionHeader from "./SectionHeader";

export default function NewCollections({ products }: { products: HttpTypes.StoreProduct[] }) {
  const { addToCart, currencyCode } = useCart();

  if (products.length === 0) return null;

  return (
    <section className="px-6 md:px-16 lg:px-28 max-w-[1440px] mx-auto w-full">
      <SectionHeader title="New" muted="arrivals" linkHref="/shop?sort=newest" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {products.map((p, i) => (
          // Each row cascades in from the left.
          <ProductCard key={p.id} product={p} currencyCode={currencyCode} onQuickAdd={addToCart} revealDelay={(i % 4) * 90} showNewBadge={false} />
        ))}
      </div>
    </section>
  );
}
