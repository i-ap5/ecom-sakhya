"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { HttpTypes } from "@medusajs/types";
import ProductImage from "./ProductImage";
import { formatPrice, getCheapestVariant, listProducts } from "@/lib/medusa/products";
import { useCart } from "../context/CartContext";

const SEARCH_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-ink">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z" />
  </svg>
);

// Search that lives in the navbar itself: no overlay. Typing shows matches in a
// panel attached under the field.
//   "inline": the field in the middle of the bar (tablet and up); it widens on focus.
//   "bar":    phones; the whole top bar becomes the field until it is closed.
export default function NavSearch({
  mode,
  suggestions = [],
  focusSignal = 0,
  onActiveChange,
  onClose,
}: {
  mode: "inline" | "bar";
  // One-tap searches shown before anything is typed (the store's category names).
  suggestions?: string[];
  // Change this number to move focus into the field (keyboard shortcut).
  focusSignal?: number;
  onActiveChange?: (active: boolean) => void;
  // "bar" mode: called when the shopper leaves search, so the parent can remove it.
  onClose?: () => void;
}) {
  const router = useRouter();
  const { currencyCode } = useCart();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<HttpTypes.StoreProduct[]>([]);
  const [loadedForQuery, setLoadedForQuery] = useState("");
  const [active, setActive] = useState(mode === "bar");
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const trimmedQuery = query.trim();
  const loading = trimmedQuery !== "" && trimmedQuery !== loadedForQuery;
  const displayedResults = trimmedQuery ? results : [];

  const activate = () => {
    setActive(true);
    onActiveChange?.(true);
  };
  const close = () => {
    setActive(false);
    onActiveChange?.(false);
    inputRef.current?.blur();
    onClose?.();
  };
  // Lets the listeners below call the latest `close` without re-subscribing every render.
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  useEffect(() => {
    if (mode === "bar" || focusSignal > 0) inputRef.current?.focus();
  }, [mode, focusSignal]);

  // Leaving the field and its panel, by pointer or by keyboard, closes the search.
  useEffect(() => {
    if (!active) return;
    const leftSearch = (e: Event) => {
      if (!rootRef.current?.contains(e.target as Node)) closeRef.current();
    };
    document.addEventListener("mousedown", leftSearch);
    document.addEventListener("focusin", leftSearch);
    return () => {
      document.removeEventListener("mousedown", leftSearch);
      document.removeEventListener("focusin", leftSearch);
    };
  }, [active]);

  useEffect(() => {
    if (!trimmedQuery) return;
    const handle = setTimeout(() => {
      listProducts({ q: trimmedQuery, limit: 6 })
        .then(({ products }) => {
          setResults(products);
          setLoadedForQuery(trimmedQuery);
        })
        .catch((error) => console.error("Search failed", error));
    }, 300);
    return () => clearTimeout(handle);
  }, [trimmedQuery]);

  const finish = () => {
    setQuery("");
    close();
  };
  const goToAllResults = () => {
    if (!trimmedQuery) return;
    router.push(`/shop?q=${encodeURIComponent(trimmedQuery)}`);
    finish();
  };

  const input = (
    <input
      ref={inputRef}
      type="text"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      onFocus={activate}
      onKeyDown={(e) => e.key === "Escape" && close()}
      placeholder="Search kurtis, sets, tops…"
      aria-label="Search products"
      autoComplete="off"
      // 16px on phones: anything smaller makes iOS zoom the page on focus.
      className="flex-1 min-w-0 h-full bg-transparent text-base md:text-sm text-ink placeholder:text-gray-500 outline-none"
    />
  );

  const clearButton = query && (
    <button
      type="button"
      onClick={() => {
        setQuery("");
        inputRef.current?.focus();
      }}
      aria-label="Clear search"
      className="press shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-gray-600 hover:text-ink hover:bg-ink/[0.06] cursor-pointer"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  );

  const panel = (
    <>
      {/* Nothing typed yet: one-tap searches */}
      {!trimmedQuery && suggestions.length > 0 && (
        <div className="p-4">
          <p className="text-xs text-gray-500 mb-3">Popular searches</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setQuery(term);
                  inputRef.current?.focus();
                }}
                className="press h-10 px-4 rounded-[14px] bg-sand text-sm text-ink capitalize hover:bg-sand-deep cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Placeholder rows keep the panel from jumping while results load */}
      {loading && (
        <div className="p-2" aria-label="Searching">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-4 p-2.5 animate-pulse">
              <div className="w-12 aspect-[3/4] rounded-xl bg-sand" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-2/5 rounded bg-sand" />
                <div className="h-3 w-1/5 rounded bg-sand" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && trimmedQuery && displayedResults.length === 0 && (
        <div className="px-5 py-9 text-center">
          <p className="text-sm text-ink">Nothing found for &quot;{trimmedQuery}&quot;</p>
          <p className="text-sm text-gray-500 mt-1">Try a shorter word, or browse the shop.</p>
        </div>
      )}

      {!loading && displayedResults.length > 0 && (
        <>
          <div className="p-2">
            {displayedResults.map((product) => {
              const price = getCheapestVariant(product)?.calculated_price?.calculated_amount;
              return (
                <Link
                  key={product.id}
                  href={`/products/${product.handle}`}
                  onClick={finish}
                  className="group flex items-center gap-4 p-2.5 rounded-[16px] hover:bg-sand transition-colors"
                >
                  <div className="relative w-12 aspect-[3/4] rounded-xl overflow-hidden bg-sand shrink-0">
                    {product.thumbnail && (
                      <ProductImage src={product.thumbnail} alt="" fill sizes="48px" className="object-cover object-top" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink truncate first-letter:uppercase">{product.title}</p>
                    <p className="text-sm font-medium tabular-nums mt-0.5">
                      {price != null ? formatPrice(price, currencyCode) : "—"}
                    </p>
                  </div>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true" className="mr-2 text-ink opacity-0 -translate-x-1 transition-[opacity,translate] duration-400 ease-[var(--ease-butter)] group-hover:opacity-100 group-hover:translate-x-0">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
                  </svg>
                </Link>
              );
            })}
          </div>
          <div className="p-2 border-t border-ink/[0.07]">
            <button
              type="button"
              onClick={goToAllResults}
              className="press w-full h-11 rounded-[14px] bg-ink text-white text-sm font-medium hover:bg-ink/85 cursor-pointer"
            >
              See all results for &quot;{trimmedQuery}&quot;
            </button>
          </div>
        </>
      )}
    </>
  );
  const panelHasContent = trimmedQuery !== "" || suggestions.length > 0;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    goToAllResults();
  };

  if (mode === "bar") {
    return (
      <div ref={rootRef} className="md:hidden absolute inset-0 z-10 bg-white flex items-center gap-1 pl-6 pr-3 animate-[backdrop-in_200ms_ease-out]">
        <form onSubmit={onSubmit} role="search" className="flex-1 min-w-0 h-11 pl-3.5 pr-1.5 rounded-2xl bg-sand flex items-center gap-3">
          {SEARCH_ICON}
          {input}
          {clearButton}
        </form>
        <button type="button" onClick={finish} className="press shrink-0 h-11 px-3 text-sm font-medium text-ink cursor-pointer">
          Cancel
        </button>
        {panelHasContent && (
          <div className="absolute top-full inset-x-0 max-h-[calc(100dvh-9rem)] overflow-y-auto overscroll-contain bg-white border-y border-ink/[0.07] shadow-[0_30px_50px_-30px_rgb(0_0_0/0.4)]">
            {panel}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={`relative hidden md:block justify-self-center w-full transition-[max-width] duration-500 ease-[var(--ease-butter)] ${active ? "max-w-[36rem]" : "max-w-md"}`}
    >
      <form
        onSubmit={onSubmit}
        role="search"
        className={`h-12 pl-4 pr-2 rounded-2xl bg-white border flex items-center gap-3 transition-[border-color,box-shadow] duration-500 ease-[var(--ease-butter)] ${active ? "border-ink/30 shadow-[0_10px_30px_-16px_rgb(0_0_0/0.35)]" : "border-ink/10 shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:border-ink/25"}`}
      >
        {SEARCH_ICON}
        {input}
        {clearButton}
        {/* Keyboard hint: pressing "/" anywhere moves focus here */}
        {!active && (
          <kbd className="hidden lg:flex shrink-0 w-7 h-7 rounded-lg bg-sand items-center justify-center font-sans text-xs text-gray-600">
            /
          </kbd>
        )}
      </form>
      {active && panelHasContent && (
        <div className="absolute top-full inset-x-0 mt-2 max-h-[70dvh] overflow-y-auto bg-white border border-ink/[0.08] rounded-[20px] shadow-[0_30px_60px_-28px_rgb(0_0_0/0.4)] animate-[sheet-up_350ms_var(--ease-butter)]">
          {panel}
        </div>
      )}
    </div>
  );
}
