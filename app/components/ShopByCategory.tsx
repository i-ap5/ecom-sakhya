import Link from "next/link";
import ProductImage from "./ProductImage";
import SectionHeader from "./SectionHeader";
import type { CategoryTile } from "@/lib/medusa/home";

const ARROW = (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
  </svg>
);

const COLUMNS: Record<number, string> = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3" };

export default function ShopByCategory({ tiles }: { tiles: CategoryTile[] }) {
  if (tiles.length === 0) return null;
  // Up to three categories: wide cards with the photo at its natural portrait shape
  // beside the name. More than that: a row of portrait tiles with the name underneath.
  const wide = tiles.length <= 3;

  return (
    <section className="px-6 md:px-16 lg:px-28 max-w-[1440px] mx-auto w-full">
      <SectionHeader title="Shop by" muted="category" linkHref="/shop" />

      {wide ? (
        <div className={`grid grid-cols-1 ${COLUMNS[tiles.length]} gap-3 md:gap-4`}>
          {tiles.map((category, i) => (
            <Link
              key={category.id}
              href={`/shop?category=${category.id}`}
              data-reveal
              style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
              className="group press flex items-stretch gap-2 rounded-[28px] bg-sand p-1.5"
            >
              <div className="flex-1 min-w-0 flex flex-col justify-between gap-6 p-4 md:p-6">
                <p className="text-2xl md:text-3xl leading-tight tracking-[-0.015em] capitalize">{category.name}</p>
                <span className="self-start flex items-center gap-2.5 rounded-2xl bg-white pl-4 pr-1.5 h-11 text-sm font-medium text-ink">
                  Shop now
                  <span className="w-8 h-8 rounded-xl bg-ink text-white flex items-center justify-center transition-transform duration-500 ease-[var(--ease-butter)] group-hover:rotate-45">
                    {ARROW}
                  </span>
                </span>
              </div>
              <div className={`relative shrink-0 ${tiles.length === 3 ? "w-[45%]" : "w-[44%] md:w-[42%]"} aspect-[3/4] rounded-[22px] overflow-hidden bg-sand-deep`}>
                <ProductImage
                  src={category.thumbnail}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 22vw, 44vw"
                  className="object-cover object-top transition-[scale] duration-[1400ms] ease-[var(--ease-butter)] group-hover:scale-[1.05]"
                />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto snap-x no-scrollbar -mx-6 px-6 md:mx-0 md:px-0 md:grid md:grid-cols-4 lg:grid-cols-6 md:gap-4 md:overflow-visible">
          {tiles.map((category, i) => (
            <Link
              key={category.id}
              href={`/shop?category=${category.id}`}
              data-reveal
              style={{ "--reveal-delay": `${Math.min(i, 5) * 80}ms` } as React.CSSProperties}
              className="group press snap-start shrink-0 w-[42%] sm:w-[30%] md:w-auto rounded-[26px] bg-sand p-1.5"
            >
              <div className="relative w-full aspect-[3/4] rounded-[20px] overflow-hidden bg-sand-deep">
                <ProductImage
                  src={category.thumbnail}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 16vw, (min-width: 768px) 25vw, 42vw"
                  className="object-cover object-top transition-[scale] duration-[1400ms] ease-[var(--ease-butter)] group-hover:scale-[1.05]"
                />
              </div>
              <p className="px-2.5 pt-2.5 pb-1.5 text-sm font-medium text-ink capitalize truncate">{category.name}</p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
