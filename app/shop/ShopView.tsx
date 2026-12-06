"use client";
import { useOptimistic, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { HttpTypes } from "@medusajs/types";
import ProductCard from "../components/ProductCard";
import { useCart } from "../context/CartContext";
import { SORTS } from "./sorts";

// Keyed by URL parameter name; null means "not set".
export type ShopFilters = {
  category: string | null;
  collection: string | null;
  sort: string | null;
  instock: string | null;
  sale: string | null;
};

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 px-4 h-9 rounded-full text-sm transition-colors cursor-pointer ${
        active ? "bg-black text-white" : "border border-gray-200 text-gray-700 hover:border-black"
      }`}
    >
      {children}
    </button>
  );
}

// Interactive part of the shop page. Products are fetched, filtered and sorted on
// the server (see page.tsx); changing a filter updates the URL, which re-renders
// the page with the new list.
export default function ShopView({
  products,
  categories,
  collections,
  title,
  searchQuery,
  hasSaleItems,
  filters: serverFilters,
}: {
  products: HttpTypes.StoreProduct[];
  categories: HttpTypes.StoreProductCategory[];
  collections: HttpTypes.StoreCollection[];
  title: string;
  searchQuery: string;
  hasSaleItems: boolean;
  filters: ShopFilters;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { addToCart, currencyCode } = useCart();
  const [pending, startTransition] = useTransition();
  // Chips and checkboxes flip immediately while the new list loads.
  const [filters, setOptimisticFilters] = useOptimistic(serverFilters);

  const setParam = (updates: Partial<ShopFilters>) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    const query = next.toString();
    startTransition(() => {
      setOptimisticFilters((current) => ({ ...current, ...updates }));
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  };

  const clearAll = () => {
    startTransition(() => {
      setOptimisticFilters({ category: null, collection: null, sort: null, instock: null, sale: null });
      router.replace(pathname, { scroll: false });
    });
  };

  const hasFilters = !!(filters.category || filters.collection || searchQuery || filters.instock || filters.sale);

  return (
    <main className="flex-1 px-6 md:px-16 lg:px-28 pt-10 md:pt-14 pb-16 md:pb-24 max-w-[1440px] mx-auto w-full">
      {/* Heading */}
      <div className="flex items-end justify-between gap-4 mb-6">
        <div className="min-w-0">
          {searchQuery && <p className="text-sm text-gray-500 mb-1">Search results for</p>}
          <h1 className="text-3xl md:text-4xl font-medium tracking-tight capitalize truncate">{title}</h1>
        </div>
        {!pending && (
          <p className="text-sm text-gray-500 shrink-0">
            {products.length} {products.length === 1 ? "item" : "items"}
          </p>
        )}
      </div>

      {/* Collections */}
      {collections.length > 0 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-6 px-6 md:mx-0 md:px-0 mb-3">
          {collections.map((c) => (
            <Chip
              key={c.id}
              active={filters.collection === c.id}
              onClick={() => setParam({ collection: filters.collection === c.id ? null : c.id })}
            >
              {c.title.trim()}
            </Chip>
          ))}
        </div>
      )}

      {/* Toolbar: categories + sort/filters */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 pb-6 mb-8 border-b border-gray-100">
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-6 px-6 md:mx-0 md:px-0 lg:flex-1">
          <Chip active={!filters.category} onClick={() => setParam({ category: null })}>
            All
          </Chip>
          {categories.map((cat) => (
            <Chip key={cat.id} active={filters.category === cat.id} onClick={() => setParam({ category: cat.id })}>
              {cat.name}
            </Chip>
          ))}
        </div>

        <div className="flex items-center gap-4 shrink-0">
          {(hasSaleItems || filters.sale) && (
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={!!filters.sale}
                onChange={(e) => setParam({ sale: e.target.checked ? "1" : null })}
                className="w-4 h-4 accent-black cursor-pointer"
              />
              On sale
            </label>
          )}
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={!!filters.instock}
              onChange={(e) => setParam({ instock: e.target.checked ? "1" : null })}
              className="w-4 h-4 accent-black cursor-pointer"
            />
            In stock
          </label>
          <div className="relative ml-auto lg:ml-0">
            <select
              value={filters.sort ?? "featured"}
              onChange={(e) => setParam({ sort: e.target.value === "featured" ? null : e.target.value })}
              aria-label="Sort products"
              className="appearance-none h-9 pl-4 pr-9 rounded-full border border-gray-200 text-sm bg-white cursor-pointer outline-none hover:border-black focus:border-black transition-colors"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </div>
        </div>
      </div>

      {/* Products grid: the current list stays visible, dimmed, while a filter change loads */}
      <div aria-busy={pending} className={`transition-opacity duration-200 ${pending ? "opacity-50" : ""}`}>
        {products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-base font-medium">Nothing here yet</p>
            <p className="text-sm text-gray-500 mt-1">Try a different filter or search term.</p>
            {hasFilters && (
              <button
                onClick={clearAll}
                className="mt-6 text-sm font-medium underline underline-offset-4 decoration-gray-300 hover:decoration-black cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 md:gap-x-5 gap-y-10">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} currencyCode={currencyCode} onQuickAdd={addToCart} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
