"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import type { HttpTypes } from "@medusajs/types";
import ProductImage from "./ProductImage";
import QuickAddSheet from "./QuickAddSheet";
import {
  formatPrice,
  getCheapestVariant,
  getColorValues,
  getDiscountPercent,
  getLowStockCount,
  getOriginalAmount,
  isNewProduct,
  isProductSoldOut,
} from "@/lib/medusa/products";

// Shoppers judge clothes from the list by its photos (Baymard: 3+ per item is best),
// so a card can be swiped (or arrowed through on desktop) up to this many.
const MAX_PHOTOS = 4;
const MAX_SWATCHES = 5;
const IMAGE_SIZES = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw";

// Colour names a browser doesn't know, plus the basic ones toned down to fabric shades
// (CSS's own "blue" or "green" is a harsh screen colour). Anything not listed is passed
// to CSS as-is; a name CSS can't read falls back to the sand dot.
const SWATCH_COLORS: Record<string, string> = {
  black: "#1f1d1b",
  white: "#fbfaf7",
  grey: "#9a9792",
  gray: "#9a9792",
  red: "#b8323a",
  pink: "#e8a3b5",
  orange: "#e07a3a",
  yellow: "#e8cf3f",
  green: "#4f8a5b",
  blue: "#4a6fa8",
  navy: "#1f2f52",
  purple: "#6e4a8e",
  brown: "#7a5236",
  "off white": "#f4efe4",
  "off-white": "#f4efe4",
  cream: "#f3ead6",
  ivory: "#f6f1e3",
  beige: "#e6d8bf",
  peach: "#f4b9a0",
  mustard: "#d9a514",
  maroon: "#6d1a2a",
  wine: "#6b1f33",
  rust: "#b4532a",
  mint: "#a9dcc4",
  "bottle green": "#1f4d36",
  lavender: "#c7b8e0",
  "sky blue": "#8ec5e8",
  "baby pink": "#f5c6d0",
  multicolor: "conic-gradient(#e0504a, #e8b13a, #5fb36b, #4a7fd1, #a45bd1, #e0504a)",
  multicolour: "conic-gradient(#e0504a, #e8b13a, #5fb36b, #4a7fd1, #a45bd1, #e0504a)",
};

const swatchStyle = (name: string): React.CSSProperties => {
  const value = SWATCH_COLORS[name.toLowerCase()] ?? name.toLowerCase();
  return value.includes("gradient") ? { backgroundImage: value } : { backgroundColor: value };
};

const ARROW_PATH = { prev: "M15.75 19.5L8.25 12l7.5-7.5", next: "M8.25 4.5l7.5 7.5-7.5 7.5" };

export default function ProductCard({
  product,
  currencyCode,
  onQuickAdd,
  revealDelay,
  showNewBadge = true,
  gallery = true,
}: {
  product: HttpTypes.StoreProduct;
  currencyCode: string;
  onQuickAdd: (variantId: string) => unknown;
  // Set (in ms) to have the card fade in as it scrolls into view on pages that mount <ScrollReveal />.
  revealDelay?: number;
  // Turn off where every card would carry it (a "New arrivals" row).
  showNewBadge?: boolean;
  // Swipeable photos. Turn off inside rows that themselves scroll sideways, where the
  // two swipes would fight; the card then shows its second photo on hover instead.
  gallery?: boolean;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  // Photos past the first are only downloaded once the shopper shows interest in the card.
  const [engaged, setEngaged] = useState(false);
  const [active, setActive] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);

  const variant = getCheapestVariant(product);
  const price = variant?.calculated_price?.calculated_amount;
  const discountPercent = getDiscountPercent(variant);
  const isNew = isNewProduct(product);
  const soldOut = isProductSoldOut(product);
  const lowStock = soldOut ? undefined : getLowStockCount(product);
  const colors = getColorValues(product);
  const photos = [product.thumbnail, ...(product.images ?? []).map((img) => img.url)]
    .filter((url, i, all): url is string => !!url && all.indexOf(url) === i)
    .slice(0, MAX_PHOTOS);
  const swipeable = gallery && photos.length > 1;
  const hoverPhoto = !gallery && !soldOut ? photos[1] : undefined;
  const badge = soldOut
    ? { label: "Sold out", className: "bg-ink text-white" }
    : isNew && showNewBadge
      ? { label: "New", className: "bg-white text-ink" }
      : undefined;
  const href = `/products/${product.handle}`;

  // One size: add it straight away. Several: let the shopper choose.
  const quickAdd = () => {
    if (!variant) return;
    if ((product.variants?.length ?? 0) > 1) setPickerOpen(true);
    else onQuickAdd(variant.id);
  };

  const goTo = (index: number) => {
    const el = scroller.current;
    if (!el) return;
    setEngaged(true);
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  };

  const photoClass = `object-cover object-top ${soldOut ? "saturate-[0.7]" : ""}`;

  return (
    <div
      className="group flex flex-col"
      data-reveal={revealDelay != null ? "" : undefined}
      style={revealDelay ? ({ "--reveal-delay": `${revealDelay}ms` } as React.CSSProperties) : undefined}
      onPointerEnter={() => setEngaged(true)}
      onTouchStart={() => setEngaged(true)}
      onFocus={() => setEngaged(true)}
    >
      <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden bg-sand-deep">
        {!product.thumbnail && (
          <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-logo text-xs tracking-[0.3em] uppercase text-ink/30">
            Label We
          </span>
        )}

        {swipeable ? (
          <div
            ref={scroller}
            onScroll={(e) => {
              const el = e.currentTarget;
              setActive(Math.round(el.scrollLeft / el.clientWidth));
            }}
            className="absolute inset-0 flex overflow-x-auto snap-x snap-mandatory no-scrollbar overscroll-x-contain"
          >
            {photos.map((url, i) => (
              <Link
                key={url}
                href={href}
                // Only the first photo is announced and tabbable; the rest are the same link.
                aria-label={i === 0 ? product.title : undefined}
                aria-hidden={i === 0 ? undefined : true}
                tabIndex={i === 0 ? undefined : -1}
                className="relative shrink-0 w-full h-full snap-start snap-always"
              >
                {(i === 0 || engaged) && (
                  <ProductImage src={url} alt={i === 0 ? product.title : ""} fill sizes={IMAGE_SIZES} className={photoClass} />
                )}
              </Link>
            ))}
          </div>
        ) : (
          <Link href={href} aria-label={product.title} className="absolute inset-0">
            {product.thumbnail && (
              <ProductImage
                src={product.thumbnail}
                alt={product.title}
                fill
                sizes={IMAGE_SIZES}
                className={`${photoClass} transition-[scale] duration-[1200ms] ease-[var(--ease-butter)] group-hover:scale-[1.04]`}
              />
            )}
            {engaged && hoverPhoto && (
              <ProductImage
                src={hoverPhoto}
                alt=""
                fill
                sizes={IMAGE_SIZES}
                className="object-cover object-top opacity-0 transition-[opacity,scale] duration-700 ease-[var(--ease-butter)] group-hover:opacity-100 group-hover:scale-[1.04]"
              />
            )}
          </Link>
        )}

        {swipeable && (
          <>
            {/* Arrows for mouse users, shown on hover; touch screens swipe instead */}
            {(["prev", "next"] as const).map((dir) => {
              const target = dir === "prev" ? active - 1 : active + 1;
              if (target < 0 || target >= photos.length) return null;
              return (
                <button
                  key={dir}
                  type="button"
                  onClick={() => goTo(target)}
                  aria-label={dir === "prev" ? "Previous photo" : "Next photo"}
                  className={`hidden [@media(hover:hover)]:flex absolute top-1/2 -translate-y-1/2 ${dir === "prev" ? "left-2" : "right-2"} z-10 w-8 h-8 rounded-full bg-white/90 text-ink items-center justify-center shadow-[0_2px_10px_-4px_rgb(0_0_0/0.35)] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-300 hover:bg-white cursor-pointer`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d={ARROW_PATH[dir]} />
                  </svg>
                </button>
              );
            })}
            {/* Dots: how many photos there are, and which one is showing */}
            <div aria-hidden="true" className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 rounded-full bg-ink/25 backdrop-blur-sm px-1.5 py-1">
              {photos.map((url, i) => (
                <span
                  key={url}
                  className={`h-1.5 rounded-full bg-white transition-all duration-300 ${i === active ? "w-3.5" : "w-1.5 opacity-60"}`}
                />
              ))}
            </div>
          </>
        )}

        {badge && (
          <span
            className={`absolute top-2.5 left-2.5 z-10 text-[10px] font-medium uppercase tracking-[0.08em] px-2 py-1 rounded-md ${badge.className}`}
          >
            {badge.label}
          </span>
        )}
        {variant && !soldOut && (
          // Always visible, so it works the same with a mouse, a keyboard or a thumb.
          <button
            onClick={quickAdd}
            aria-label={`Quick add ${product.title}`}
            className="press absolute bottom-2.5 right-2.5 z-10 w-10 h-10 rounded-full bg-white/95 text-ink flex items-center justify-center shadow-[0_4px_14px_-6px_rgb(0_0_0/0.35)] hover:bg-ink hover:text-white cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
            </svg>
          </button>
        )}
      </div>

      <Link href={href} className="flex flex-col gap-1 px-0.5 pt-3">
        {/* Colour choices, shown when there is more than one (Baymard: swatches beat "more colours" text) */}
        {colors.length > 1 && (
          <div className="flex items-center gap-1.5 mb-0.5" aria-label={`Available in ${colors.join(", ")}`} role="img">
            {colors.slice(0, MAX_SWATCHES).map((name) => (
              <span
                key={name}
                title={name}
                className="w-3.5 h-3.5 rounded-full bg-sand-deep ring-1 ring-inset ring-ink/15"
                style={swatchStyle(name)}
              />
            ))}
            {colors.length > MAX_SWATCHES && (
              <span className="text-[11px] text-gray-500 tabular-nums">+{colors.length - MAX_SWATCHES}</span>
            )}
          </div>
        )}
        <p className="text-sm text-ink/80 truncate first-letter:uppercase">{product.title}</p>
        <div className="flex items-baseline gap-2">
          <p className={`text-[15px] font-medium tabular-nums ${soldOut ? "text-ink/45" : "text-ink"}`}>
            {price != null ? formatPrice(price, currencyCode) : "—"}
          </p>
          {discountPercent && (
            <>
              <p className="text-xs text-gray-400 line-through tabular-nums">
                {formatPrice(getOriginalAmount(variant)!, currencyCode)}
              </p>
              {!soldOut && <p className="text-xs font-medium text-sale">{discountPercent}% off</p>}
            </>
          )}
        </div>
        {lowStock && <p className="text-xs text-warn">Only {lowStock} left</p>}
      </Link>

      {pickerOpen && (
        <QuickAddSheet
          product={product}
          currencyCode={currencyCode}
          onClose={() => setPickerOpen(false)}
          onPick={(variantId) => {
            setPickerOpen(false);
            onQuickAdd(variantId);
          }}
        />
      )}
    </div>
  );
}
