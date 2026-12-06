"use client";
import { useRef } from "react";
import type { HttpTypes } from "@medusajs/types";
import { useCart } from "../context/CartContext";
import ProductCard from "./ProductCard";
import SectionHeader from "./SectionHeader";

export default function TrendingNow({
  products: allProducts,
  viewAllHref,
}: {
  products: HttpTypes.StoreProduct[];
  viewAllHref: string;
}) {
  const { addToCart, currencyCode } = useCart();
  const trackRef = useRef<HTMLDivElement>(null);
  // Only show products that have a photo, so no blank cards appear.
  const products = allProducts.filter((product) => product.thumbnail);

  if (products.length === 0) return null;

  const scroll = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section className="px-6 md:px-16 lg:px-28 max-w-[1440px] mx-auto w-full">
      <SectionHeader title="Trending" muted="now" linkHref={viewAllHref}>
        <div className="hidden md:flex gap-2">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              onClick={() => scroll(dir)}
              aria-label={dir === -1 ? "Scroll left" : "Scroll right"}
              className="glass press w-11 h-11 rounded-2xl flex items-center justify-center text-gray-700 hover:text-black cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d={dir === -1 ? "M15.75 19.5L8.25 12l7.5-7.5" : "M8.25 4.5l7.5 7.5-7.5 7.5"} />
              </svg>
            </button>
          ))}
        </div>
      </SectionHeader>

      <div
        ref={trackRef}
        data-reveal
        className="flex gap-3 md:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar -mx-6 px-6 md:mx-0 md:px-0"
      >
        {products.map((p) => (
          <div key={p.id} className="snap-start shrink-0 w-[62%] sm:w-[40%] md:w-[calc((100%-3*1rem)/4)]">
            {/* This row already swipes sideways, so the cards don't */}
            <ProductCard product={p} currencyCode={currencyCode} onQuickAdd={addToCart} gallery={false} />
          </div>
        ))}
      </div>
    </section>
  );
}
