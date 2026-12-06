"use client";
import { createPortal } from "react-dom";
import Link from "next/link";
import type { HttpTypes } from "@medusajs/types";
import ProductImage from "./ProductImage";
import { useDialog } from "./ui/useDialog";
import { formatPrice, isVariantInStock } from "@/lib/medusa/products";

// Size picker opened from a product card: a bottom sheet on phones, a small
// centred panel on larger screens. Picking a size adds it to the bag.
export default function QuickAddSheet({
  product,
  currencyCode,
  onPick,
  onClose,
}: {
  product: HttpTypes.StoreProduct;
  currencyCode: string;
  onPick: (variantId: string) => void;
  onClose: () => void;
}) {
  const { ref, dialogProps } = useDialog<HTMLDivElement>(true, onClose, `Choose a size for ${product.title}`);
  const variants = product.variants ?? [];
  const prices = variants.map((v) => v.calculated_price?.calculated_amount).filter((p): p is number => p != null);
  const fromPrice = prices.length ? Math.min(...prices) : null;
  const priceVaries = new Set(prices).size > 1;
  // Titles like "M / Blue" mean a variant is more than just a size.
  const heading = variants.some((v) => v.title?.includes("/")) ? "Select an option" : "Select size";

  return createPortal(
    <div className="fixed inset-0 z-[150] flex items-end md:items-center justify-center">
      <div
        className="absolute inset-0 bg-black/35 backdrop-blur-[3px] animate-[backdrop-in_300ms_ease-out]"
        onClick={onClose}
      />
      <div
        ref={ref}
        {...dialogProps}
        className="bg-white border border-ink/[0.07] relative w-full md:max-w-sm rounded-t-3xl md:rounded-3xl px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:p-6 outline-none animate-[sheet-up_450ms_var(--ease-butter)]"
      >
        {/* Grabber, as on a native sheet */}
        <div aria-hidden="true" className="md:hidden mx-auto mb-4 h-1 w-10 rounded-full bg-ink/15" />

        <div className="flex items-center gap-4">
          {product.thumbnail && (
            <div className="relative w-16 aspect-[3/4] shrink-0 rounded-lg overflow-hidden bg-sand">
              <ProductImage src={product.thumbnail} alt="" fill sizes="64px" className="object-cover object-top" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm text-ink truncate">{product.title}</p>
            {fromPrice != null && (
              <p className="text-sm font-medium mt-1">
                {priceVaries && "From "}
                {formatPrice(fromPrice, currencyCode)}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="press shrink-0 self-start w-11 h-11 -mr-2 -mt-1 rounded-full flex items-center justify-center text-gray-600 hover:text-ink hover:bg-ink/5 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="text-[11px] uppercase tracking-[0.2em] text-gray-600 mt-6 mb-3">{heading}</p>
        <div className="flex flex-wrap gap-2">
          {variants.map((variant, i) => {
            const available = isVariantInStock(variant) && variant.calculated_price != null;
            return (
              <button
                key={variant.id}
                disabled={!available}
                onClick={() => onPick(variant.id)}
                className="press min-w-14 min-h-11 px-4 rounded-full border border-ink/15 bg-white/70 text-sm font-medium text-ink hover:bg-ink hover:text-white hover:border-ink cursor-pointer disabled:cursor-not-allowed disabled:bg-transparent disabled:text-gray-400 disabled:line-through disabled:hover:bg-transparent disabled:hover:text-gray-400 disabled:hover:border-ink/15"
              >
                {variant.title || `Option ${i + 1}`}
                {!available && <span className="sr-only"> (sold out)</span>}
              </button>
            );
          })}
        </div>

        <Link
          href={`/products/${product.handle}`}
          onClick={onClose}
          className="link-sweep inline-block mt-6 text-sm text-gray-700"
        >
          View full details
        </Link>
      </div>
    </div>,
    document.body
  );
}
